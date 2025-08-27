import { type NextRequest, NextResponse } from "next/server"
import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI!
const dbName = process.env.DB_NAME || "library"

export async function POST(request: NextRequest) {
  try {
    const client = new MongoClient(uri)
    await client.connect()

    const db = client.db(dbName)
    const collection = db.collection("books")

    const bookData = await request.json()

    const bookDocument = {
      title: bookData.title,
      author: bookData.author,
      category: bookData.category,
      available: bookData.available,
      coverImage: bookData.coverImage
        ? bookData.coverImage.replace("/public/cover/", "/cover/")
        : "/cover/placeholder.png",
      updatedAt: new Date(),
    }

    const result = await collection.insertOne(bookDocument)

    await client.close()

    return NextResponse.json({
      success: true,
      message: "เพิ่มหนังสือสำเร็จ",
      id: result.insertedId,
    })
  } catch (error) {
    console.error("Error adding book:", error)
    return NextResponse.json({ error: "ไม่สามารถเพิ่มหนังสือได้" }, { status: 500 })
  }
}
