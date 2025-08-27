"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { BookOpen, Upload, Plus } from "lucide-react"

interface BookData {
  title: string
  author: string
  category: string
  available: boolean
  coverImage?: File
  borrowedBy?: string
  borrowerPhone?: string
  description?: string
}

export default function AddBookPage() {
  const [bookData, setBookData] = useState<BookData>({
    title: "",
    author: "",
    category: "",
    available: true,
    description: "",
  })
  const [coverImage, setCoverImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const categories = [
    "นิยาย",
    "ความรู้",
    "วิทยาศาสตร์",
    "ประวัติศาสตร์",
    "ศิลปะ",
    "การศึกษา",
    "เทคโนโลยี",
    "ธุรกิจ",
    "การพัฒนาตนเอง",
    "อื่นๆ",
  ]

  const handleInputChange = (field: keyof BookData, value: string | number | boolean) => {
    setBookData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setCoverImage(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const formData = new FormData()

      // Add book data to FormData
      Object.entries(bookData).forEach(([key, value]) => {
        formData.append(key, value.toString())
      })

      // Add cover image if exists
      if (coverImage) {
        formData.append("coverImage", coverImage)
      }

      const response = await fetch("/api/books", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          title: "เพิ่มหนังสือสำเร็จ! 📚",
          description: `หนังสือ "${bookData.title}" ถูกเพิ่มลงในฐานข้อมูลแล้ว`,
        })

        // Reset form
        setBookData({
          title: "",
          author: "",
          category: "",
          available: true,
          description: "",
        })
        setCoverImage(null)
        setPreviewUrl("")
      } else {
        throw new Error(result.error || "เกิดข้อผิดพลาด")
      }
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: error instanceof Error ? error.message : "ไม่สามารถเพิ่มหนังสือได้",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <BookOpen className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">เพิ่มหนังสือใหม่</h1>
          </div>
          <p className="text-gray-600">กรอกข้อมูลหนังสือเพื่อเพิ่มลงในฐานข้อมูล</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              ข้อมูลหนังสือ
            </CardTitle>
            <CardDescription>กรุณากรอกข้อมูลหนังสือให้ครบถ้วน</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">ชื่อหนังสือ *</Label>
                  <Input
                    id="title"
                    value={bookData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    placeholder="กรอกชื่อหนังสือ"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="author">ผู้แต่ง *</Label>
                  <Input
                    id="author"
                    value={bookData.author}
                    onChange={(e) => handleInputChange("author", e.target.value)}
                    placeholder="กรอกชื่อผู้แต่ง"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">หมวดหมู่ *</Label>
                  <Select value={bookData.category} onValueChange={(value) => handleInputChange("category", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="เลือกหมวดหมู่" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="available">สถานะ</Label>
                  <Select
                    value={bookData.available ? "true" : "false"}
                    onValueChange={(value) => handleInputChange("available", value === "true")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="เลือกสถานะ" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">ว่าง</SelectItem>
                      <SelectItem value="false">ไม่ว่าง</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {!bookData.available && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="borrowedBy">ผู้ยืม</Label>
                    <Input
                      id="borrowedBy"
                      value={bookData.borrowedBy || ""}
                      onChange={(e) => handleInputChange("borrowedBy", e.target.value)}
                      placeholder="กรอกชื่อผู้ยืม"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="borrowerPhone">เบอร์โทรผู้ยืม</Label>
                    <Input
                      id="borrowerPhone"
                      value={bookData.borrowerPhone || ""}
                      onChange={(e) => handleInputChange("borrowerPhone", e.target.value)}
                      placeholder="กรอกเบอร์โทรผู้ยืม"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="description">คำอธิบาย</Label>
                <Textarea
                  id="description"
                  value={bookData.description || ""}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="กรอกคำอธิบายหนังสือ"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="coverImage">รูปปกหนังสือ</Label>
                <div className="flex items-center gap-4">
                  <Input id="coverImage" type="file" accept="image/*" onChange={handleImageChange} className="flex-1" />
                  <Upload className="h-5 w-5 text-gray-400" />
                </div>
                <div className="mt-4">
                  <img
                    src={previewUrl || "/placeholder.svg?height=160&width=128&text=รูปปกหนังสือ"}
                    alt="ตัวอย่างรูปปก"
                    className="w-32 h-40 object-cover rounded-lg border shadow-sm bg-gray-100"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.src =
                        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTI4IiBoZWlnaHQ9IjE2MCIgdmlld0JveD0iMCAwIDEyOCAxNjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMjgiIGhlaWdodD0iMTYwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik00MCA2MEg4OFY4MEg0MFY2MFoiIGZpbGw9IiM5Q0EzQUYiLz4KPHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSI0MCIgeT0iNTYiPgo8cGF0aCBkPSJNMTIgMTJIMzZWMzZIMTJWMTJaIiBzdHJva2U9IiM5Q0EzQUYiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIvPgo8cGF0aCBkPSJNMTggMThMMzAgMzAiIHN0cm9rZT0iIzlDQTNBRiIgc3Ryb2tlLXdpZHRoPSIyIi8+CjxwYXRoIGQ9Ik0zMCAxOEwxOCAzMCIgc3Ryb2tlPSIjOUNBM0FGIiBzdHJva2Utd2lkdGg9IjIiLz4KPC9zdmc+Cjx0ZXh0IHg9IjY0IiB5PSIxMjAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzlDQTNBRiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+รูปปกหนังสือ</dGV4dD4KPC9zdmc+"
                    }}
                  />
                  {!previewUrl && <p className="text-sm text-gray-500 mt-2">คลิกเลือกไฟล์เพื่ออัปโหลดรูปปกหนังสือ</p>}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting || !bookData.title || !bookData.author || !bookData.category}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    กำลังเพิ่มหนังสือ...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    เพิ่มหนังสือ
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
