import { type NextRequest, NextResponse } from "next/server"
import { MongoClient } from "mongodb"
import { writeFile } from "fs/promises"
import { join } from "path"

// MongoDB connection string - you'll need to add this to your environment variables
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017"
const DB_NAME = process.env.DB_NAME || "bookstore"

let client: MongoClient | null = null

async function connectToDatabase() {
  if (!client) {
    client = new MongoClient(MONGODB_URI)
    await client.connect()
  }
  return client.db(DB_NAME)
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    const bookData: any = {
      title: formData.get("title") as string,
      author: formData.get("author") as string,
      category: formData.get("category") as string,
      available: formData.get("available") === "true",
      description: formData.get("description") as string,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    if (!bookData.available) {
      const borrowedBy = formData.get("borrowedBy") as string
      const borrowerPhone = formData.get("borrowerPhone") as string

      if (borrowedBy) {
        bookData.borrowedBy = borrowedBy
        bookData.borrowedDate = new Date()
        bookData.dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days from now
      }

      if (borrowerPhone) {
        bookData.borrowerPhone = borrowerPhone
      }
    }

    const coverImageFile = formData.get("coverImage") as File
    if (coverImageFile && coverImageFile.size > 0) {
      const bytes = await coverImageFile.arrayBuffer()
      const buffer = Buffer.from(bytes)

      const fileName = `${Date.now()}-${coverImageFile.name}`
      const filePath = join(process.cwd(), "public", "cover", fileName)

      await writeFile(filePath, buffer)
      bookData.coverImage = `/cover/${fileName}` // Fixed path without /public
    } else {
      // Use placeholder if no image uploaded
      bookData.coverImage = "/cover/placeholder.png"
    }

    // Validate required fields
    if (!bookData.title || !bookData.author || !bookData.category) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลที่จำเป็น (ชื่อหนังสือ, ผู้แต่ง, หมวดหมู่)" }, { status: 400 })
    }

    // Connect to MongoDB and insert the book
    const db = await connectToDatabase()
    const booksCollection = db.collection("books")

    const result = await booksCollection.insertOne(bookData)

    return NextResponse.json({
      success: true,
      message: "เพิ่มหนังสือสำเร็จ",
      bookId: result.insertedId,
    })
  } catch (error) {
    console.error("Error adding book:", error)
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการเพิ่มหนังสือ" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const db = await connectToDatabase()
    const booksCollection = db.collection("books")

    const books = await booksCollection.find({}).sort({ updatedAt: -1 }).toArray()

    return NextResponse.json({
      success: true,
      books: books,
    })
  } catch (error) {
    console.error("Error fetching books:", error)
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการดึงข้อมูลหนังสือ" }, { status: 500 })
  }
}
