"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ImagePlus, Lock, PencilLine } from "lucide-react";
import { toast } from "sonner";
import { getCategories, getMyProduct, updateMyProduct } from "@/lib/api";
import type { Category } from "@/types";

const FILE_TYPES = ["ZIP", "PDF", "FIG", "SKETCH", "XD", "AI", "PSD", "MP4", "DOCX", "PPTX"];

const inputClass =
  "w-full rounded-xl border border-[rgb(231,229,228)] bg-white px-4 py-3 text-sm text-[rgb(28,25,23)] outline-none transition focus:border-[rgb(67,56,202)] focus:ring-2 focus:ring-[rgb(238,242,255)]";
const labelClass = "mb-1.5 block text-sm font-semibold text-[rgb(28,25,23)]";

// Edit Product: same form as Add, prefilled from the database.
// Saving sends the product back to admin review ("pending"),
// so changed content is checked before buyers see it again.
export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = String(params.id || "");
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "",
    shortDescription: "",
    description: "",
    thumbnail: "",
    previewImages: "",
    fileKey: "",
    regularPrice: "",
    discountPrice: "",
    tags: "",
    fileType: "ZIP",
    fileSize: "",
    software: "",
  });

  useEffect(() => {
    let ignore = false;
    Promise.all([getCategories(), getMyProduct(productId)])
      .then(([categoryData, product]) => {
        if (ignore) return;
        setCategories(categoryData);
        setForm({
          name: product.name || "",
          category: product.category || "",
          shortDescription: product.shortDescription || "",
          description: product.description || "",
          thumbnail: product.thumbnail || "",
          previewImages: (product.previewImages || []).join("\n"),
          fileKey: product.fileKey || "",
          regularPrice: String(product.oldPrice || product.price || ""),
          discountPrice: product.oldPrice ? String(product.price) : "",
          tags: (product.tags || []).join(", "),
          fileType: product.fileType || "ZIP",
          fileSize: String(parseInt(product.fileSize) || ""),
          software: product.software || "",
        });
        setLoading(false);
      })
      .catch(() => {
        if (!ignore) {
          toast.error("Could not load this product.");
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, [productId]);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await updateMyProduct(productId, {
        name: form.name,
        category: form.category,
        shortDescription: form.shortDescription,
        description: form.description,
        thumbnail: form.thumbnail,
        previewImages: form.previewImages
          .split("\n")
          .map((url) => url.trim())
          .filter(Boolean),
        fileKey: form.fileKey,
        regularPrice: Number(form.regularPrice),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
        tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        fileType: form.fileType,
        fileSize: Number(form.fileSize),
        software: form.software,
      });
      toast.success("Product updated! It goes back to admin review.");
      router.push("/dashboard/seller/products");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="py-16 text-center text-[rgb(87,83,78)]">Loading product...</p>;
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[rgb(28,25,23)]">
          <PencilLine className="h-8 w-8 text-[rgb(67,56,202)]" />
          Edit Product
        </h1>
        <p className="mt-1 text-[rgb(87,83,78)]">
          After saving, the product returns to admin review. It goes live
          again once approved.
        </p>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="mt-8 space-y-5 rounded-3xl border border-[rgb(231,229,228)] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Product Name *</label>
            <input required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Nova SaaS Landing Template" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Category *</label>
            <select required value={form.category} onChange={(e) => update("category", e.target.value)} className={inputClass}>
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category._id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Short Description * <span className="font-normal text-[rgb(120,113,108)]">(at least 20 characters)</span></label>
          <input required value={form.shortDescription} onChange={(e) => update("shortDescription", e.target.value)} placeholder="One line that sells the product" className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Full Description * <span className="font-normal text-[rgb(120,113,108)]">(at least 50 characters)</span></label>
          <textarea required rows={5} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="What is included, who it is for, how to use it..." className={inputClass} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Thumbnail Image URL *</label>
            <input required type="url" value={form.thumbnail} onChange={(e) => update("thumbnail", e.target.value)} placeholder="https://..." className={inputClass} />
            {form.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.thumbnail} alt="Thumbnail preview" className="mt-3 aspect-video w-full rounded-2xl object-cover" />
            ) : (
              <div className="mt-3 flex aspect-video w-full items-center justify-center rounded-2xl bg-[rgb(250,247,242)] text-[rgb(168,162,158)]">
                <ImagePlus className="h-8 w-8" />
              </div>
            )}
          </div>
          <div>
            <label className={labelClass}>Preview Image URLs <span className="font-normal text-[rgb(120,113,108)]">(one per line)</span></label>
            <textarea rows={4} value={form.previewImages} onChange={(e) => update("previewImages", e.target.value)} placeholder={"https://...\nhttps://..."} className={inputClass} />
          </div>
        </div>

        <div className="rounded-2xl bg-[rgb(238,242,255)] p-5">
          <label className={labelClass}>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-[rgb(67,56,202)]" />
              Digital Product File (private link / storage key) *
            </span>
          </label>
          <input required value={form.fileKey} onChange={(e) => update("fileKey", e.target.value)} placeholder="Private file link buyers receive after payment" className={inputClass} />
          <p className="mt-2 text-xs leading-relaxed text-[rgb(87,83,78)]">
            This is never shown publicly. Only a buyer who paid for this
            product can reach it through the secure download.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-4">
          <div>
            <label className={labelClass}>Regular Price ($) *</label>
            <input required type="number" min="1" step="0.01" value={form.regularPrice} onChange={(e) => update("regularPrice", e.target.value)} placeholder="49" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Discount Price ($)</label>
            <input type="number" min="0" step="0.01" value={form.discountPrice} onChange={(e) => update("discountPrice", e.target.value)} placeholder="29" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>File Type *</label>
            <select value={form.fileType} onChange={(e) => update("fileType", e.target.value)} className={inputClass}>
              {FILE_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>File Size (MB) *</label>
            <input required type="number" min="1" max="500" value={form.fileSize} onChange={(e) => update("fileSize", e.target.value)} placeholder="25" className={inputClass} />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Tags <span className="font-normal text-[rgb(120,113,108)]">(comma separated)</span></label>
            <input value={form.tags} onChange={(e) => update("tags", e.target.value)} placeholder="landing page, saas, react" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Software</label>
            <input value={form.software} onChange={(e) => update("software", e.target.value)} placeholder="Figma, VS Code..." className={inputClass} />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[rgb(67,56,202)] py-3.5 font-semibold text-white transition hover:bg-[rgb(55,48,163)] disabled:opacity-60 sm:w-auto sm:px-10"
        >
          {submitting ? "Saving..." : "Save and Send for Review"}
        </button>
      </motion.form>
    </div>
  );
}
