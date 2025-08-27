import { type NextRequest, NextResponse } from "next/server"
import { MongoClient } from "mongodb"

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
    const data = await request.json(); // สำหรับ JSON
    const bookData: any = {
      title: data.title,
      author: data.author,
      category: data.category,
      available: data.available === true,
      description: data.description || "",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    if (!bookData.title || !bookData.author || !bookData.category) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลที่จำเป็น" }, { status: 400 })
    }

    const db = await connectToDatabase()
    const booksCollection = db.collection("books")
    const result = await booksCollection.insertOne(bookData)

    return NextResponse.json({ success: true, bookId: result.insertedId })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 })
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
