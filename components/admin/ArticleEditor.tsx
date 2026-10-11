'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Save } from 'lucide-react'
import { FieldWrapper, TextInput, TextArea, SelectInput } from '@/components/ui/FormField'

export type ArticleFormValues = {
  id?: string
  title: string
  slug: string
  excerpt: string
  content: string
  status: 'DRAFT' | 'PUBLISHED'
  readingTime: number
  metaTitle?: string
  metaDesc?: string
}

const EMPTY: ArticleFormValues = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  status: 'DRAFT',
  readingTime: 5,
  metaTitle: '',
  metaDesc: '',
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function ArticleEditor({ initial }: { initial?: ArticleFormValues }) {
  const router = useRouter()
  const [values, setValues] = useState<ArticleFormValues>(initial ?? EMPTY)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const isEditing = Boolean(initial?.id)

  function update<K extends keyof ArticleFormValues>(key: K, value: ArticleFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(isEditing ? `/api/articles/${initial!.id}` : '/api/articles', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || 'تعذر حفظ المقال.')
      }
      router.push('/admin/articles')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-5">
      <FieldWrapper label="العنوان" htmlFor="title" required>
        <TextInput
          id="title"
          required
          value={values.title}
          onChange={(e) => {
            const title = e.target.value
            update('title', title)
            if (!isEditing) update('slug', slugify(title))
          }}
        />
      </FieldWrapper>

      <FieldWrapper label="الرابط (slug)" htmlFor="slug" required>
        <TextInput id="slug" dir="ltr" required value={values.slug} onChange={(e) => update('slug', slugify(e.target.value))} />
      </FieldWrapper>

      <FieldWrapper label="مقتطف مختصر" htmlFor="excerpt" required>
        <TextArea id="excerpt" required value={values.excerpt} onChange={(e) => update('excerpt', e.target.value)} />
      </FieldWrapper>

      <FieldWrapper label="المحتوى" htmlFor="content" required>
        <TextArea
          id="content"
          required
          className="min-h-[320px]"
          value={values.content}
          onChange={(e) => update('content', e.target.value)}
        />
      </FieldWrapper>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper label="الحالة" htmlFor="status">
          <SelectInput id="status" value={values.status} onChange={(e) => update('status', e.target.value as 'DRAFT' | 'PUBLISHED')}>
            <option value="DRAFT">مسودة</option>
            <option value="PUBLISHED">منشور</option>
          </SelectInput>
        </FieldWrapper>
        <FieldWrapper label="مدة القراءة (دقائق)" htmlFor="readingTime">
          <TextInput
            id="readingTime"
            type="number"
            min={1}
            value={values.readingTime}
            onChange={(e) => update('readingTime', Number(e.target.value) || 1)}
          />
        </FieldWrapper>
      </div>

      <FieldWrapper label="عنوان SEO (اختياري)" htmlFor="metaTitle">
        <TextInput id="metaTitle" value={values.metaTitle} onChange={(e) => update('metaTitle', e.target.value)} />
      </FieldWrapper>
      <FieldWrapper label="وصف SEO (اختياري)" htmlFor="metaDesc">
        <TextArea id="metaDesc" value={values.metaDesc} onChange={(e) => update('metaDesc', e.target.value)} />
      </FieldWrapper>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
        حفظ المقال
      </button>
    </form>
  )
}
