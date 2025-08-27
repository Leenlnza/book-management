const { MongoClient } = require("mongodb")
const multer = require("multer")
const path = require("path")

// ตั้งค่า multer สำหรับอัปโหลดไฟล์
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/covers/")
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    cb(null, "book-" + uniqueSuffix + path.extname(file.originalname))
  },
})

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true)
    } else {
      cb(new Error("กรุณาอัปโหลดไฟล์รูปภาพเท่านั้น"), false)
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // จำกัดขนาดไฟล์ 5MB
  },
})

// เชื่อมต่อ MongoDB
async function connectToDatabase() {
  const client = new MongoClient(process.env.MONGODB_URI)
  await client.connect()
  return client.db(process.env.DB_NAME || "bookstore")
}

// API Handler
async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" })
  }

  try {
    // ใช้ multer middleware
    upload.single("coverImage")(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message })
      }

      const { title, author, isbn, category, publisher, publishYear, price, quantity, description } = req.body

      // ตรวจสอบข้อมูลที่จำเป็น
      if (!title || !author || !category || !price || !quantity) {
        return res.status(400).json({
          error: "กรุณากรอกข้อมูลที่จำเป็น: ชื่อหนังสือ, ผู้แต่ง, หมวดหมู่, ราคา, และจำนวน",
        })
      }

      // เชื่อมต่อฐานข้อมูล
      const db = await connectToDatabase()
      const booksCollection = db.collection("books")

      // สร้างข้อมูลหนังสือ
      const bookData = {
        title: title.trim(),
        author: author.trim(),
        isbn: isbn?.trim() || null,
        category: category,
        publisher: publisher?.trim() || null,
        publishYear: publishYear ? Number.parseInt(publishYear) : null,
        price: Number.parseFloat(price),
        quantity: Number.parseInt(quantity),
        description: description?.trim() || null,
        coverImage: req.file ? `/uploads/covers/${req.file.filename}` : null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      // บันทึกลงฐานข้อมูล
      const result = await booksCollection.insertOne(bookData)

      res.status(201).json({
        success: true,
        message: "เพิ่มหนังสือสำเร็จ",
        bookId: result.insertedId,
        book: bookData,
      })
    })
  } catch (error) {
    console.error("Error adding book:", error)
    res.status(500).json({
      error: "เกิดข้อผิดพลาดในการบันทึกข้อมูล",
    })
  }
}

module.exports = handler
