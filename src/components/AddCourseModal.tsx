// SkillOne — Add/Edit Course Modal
// Professional SaaS LMS design. No emojis. SVG icons via lucide-react.

import { useState, useEffect } from "react";
import { supabase } from "../services/supabaseClient";
import {
  X,
  AlertTriangle,
  Plus,
  Tag,
  Link2,
  FileUp,
  Trash2,
  Youtube,
  Globe,
  FileText,
  BookOpen,
  CheckSquare,
} from "lucide-react";

// ─────────────────────────────────────────────
// TYPE DEFINITIONS
// ─────────────────────────────────────────────

interface AddCourseModalProps {
  editingCourse?: any;
  onClose: (refresh?: boolean) => void;
  onCourseAdded?: () => void;
}

type Material = {
  id?: string;
  material_type: string;
  material_url: string;
  material_name?: string;
};

// ─────────────────────────────────────────────
// MATERIAL ICON HELPER
// ─────────────────────────────────────────────

function MaterialIcon({ type }: { type: string }) {
  if (type === "youtube") return <Youtube className="w-4 h-4 text-red-500" strokeWidth={1.5} />;
  if (type === "pdf")     return <FileText className="w-4 h-4 text-primary" strokeWidth={1.5} />;
  return <Globe className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />;
}

// ─────────────────────────────────────────────
// ADD COURSE MODAL COMPONENT
// ─────────────────────────────────────────────

export default function AddCourseModal({
  editingCourse,
  onClose,
  onCourseAdded,
}: AddCourseModalProps) {

  // ── State ──────────────────────────────────

  const [title,       setTitle]       = useState(editingCourse?.title || "");
  const [description, setDescription] = useState(editingCourse?.description || "");
  const [difficulty,  setDifficulty]  = useState(editingCourse?.difficulty_level || "Beginner");
  const [education,   setEducation]   = useState(editingCourse?.education_level || "Undergraduate");

  const [tagInput,  setTagInput]  = useState("");
  const [tags,      setTags]      = useState<string[]>(editingCourse?.tags || []);

  const [materials,      setMaterials]      = useState<Material[]>([]);
  const [allCourses,     setAllCourses]     = useState<any[]>([]);
  const [selectedPrereqs, setSelectedPrereqs] = useState<string[]>(
    editingCourse?.prerequisite_course_ids || []
  );

  const [linkInput, setLinkInput] = useState("");
  const [linkType,  setLinkType]  = useState("youtube");
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState("");

  // ── Data fetching ──────────────────────────

  useEffect(() => {
    const fetchCourses = async () => {
      const { data } = await supabase.from("courses").select("id, title");
      setAllCourses(data || []);
    };
    fetchCourses();

    if (editingCourse?.id) {
      const fetchMaterials = async () => {
        const { data } = await supabase
          .from("course_files")
          .select("*")
          .eq("course_id", editingCourse.id);
        if (data) {
          setMaterials(data.map((m) => ({
            id: m.id,
            material_type: m.material_type,
            material_url: m.material_url,
            material_name: m.material_name,
          })));
        }
      };
      fetchMaterials();
    }
  }, [editingCourse?.id]);

  // ── Tag management ─────────────────────────

  const handleAddTag = () => {
    const val = tagInput.trim();
    if (val && !tags.includes(val)) {
      setTags([...tags, val]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (t: string) => setTags(tags.filter((tag) => tag !== t));

  // ── Material management ────────────────────

  const handleAddLink = () => {
    const url = linkInput.trim();
    if (!url) { setError("Please enter a valid URL"); return; }
    setMaterials([...materials, { material_type: linkType, material_url: url, material_name: url.substring(0, 60) }]);
    setLinkInput("");
    setError("");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setSaving(true);
      const filePath = `${Date.now()}_${file.name}`;
      const { data, error: uploadError } = await supabase.storage
        .from("course-materials")
        .upload(filePath, file);
      if (uploadError) { setError("File upload failed: " + uploadError.message); return; }
      const publicUrl = supabase.storage.from("course-materials").getPublicUrl(data?.path!).data.publicUrl;
      setMaterials([...materials, { material_type: "pdf", material_url: publicUrl, material_name: file.name }]);
      setError("");
    } catch { setError("Error uploading file"); }
    finally { setSaving(false); }
  };

  const handleRemoveMaterial = (i: number) => setMaterials(materials.filter((_, ix) => ix !== i));

  // ── Prerequisite toggle ────────────────────

  const togglePrereq = (courseId: string) => {
    if (selectedPrereqs.includes(courseId)) {
      setSelectedPrereqs(selectedPrereqs.filter((id) => id !== courseId));
    } else {
      setSelectedPrereqs([...selectedPrereqs, courseId]);
    }
  };

  // ── Form submission ────────────────────────

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title.trim())       { setError("Course title is required"); return; }
    if (!description.trim()) { setError("Course description is required"); return; }
    if (tags.length === 0)   { setError("Please add at least one skill/topic tag"); return; }

    setSaving(true);
    const payload = {
      title: title.trim(), description: description.trim(),
      difficulty_level: difficulty, education_level: education,
      tags, prerequisite_course_ids: selectedPrereqs,
    };

    try {
      let courseId = editingCourse?.id;
      if (courseId) {
        await supabase.from("courses").update(payload).eq("id", courseId);
      } else {
        const { data, error: insertError } = await supabase.from("courses").insert([payload]).select();
        if (insertError || !data || data.length === 0) throw insertError || new Error("Failed to create course");
        courseId = data[0].id;
      }

      if (courseId) {
        await supabase.from("course_files").delete().eq("course_id", courseId);
        for (const m of materials) {
          await supabase.from("course_files").insert({
            course_id: courseId, material_type: m.material_type,
            material_url: m.material_url, material_name: m.material_name,
          });
        }
      }

      onCourseAdded?.();
      onClose(true);
    } catch (err: any) {
      setError(err.message || "Failed to save course");
    } finally {
      setSaving(false);
    }
  };

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────

  return (
    <div className="sk-overlay" onClick={() => onClose()}>
      <div className="sk-modal w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>

        {/* ── Header ── */}
        <div className="sticky top-0 flex items-start justify-between p-6 border-b border-border bg-card z-10">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {editingCourse ? "Edit Course" : "Create New Course"}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {editingCourse ? "Update course details and materials" : "Add a new course to the library"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onClose()}
            className="sk-btn sk-btn-ghost p-1.5 -mt-0.5 -mr-1 rounded-md"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* ── Form ── */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {/* Error banner */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={2} />
              <p>{error}</p>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
              Course Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Advanced Python Programming"
              className="sk-input"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what students will learn in this course…"
              rows={3}
              className="sk-input resize-none"
              required
            />
          </div>

          {/* Difficulty & Education grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
                Difficulty Level <span className="text-red-500">*</span>
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="sk-input sk-select"
                required
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
                Education Level <span className="text-red-500">*</span>
              </label>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="sk-input sk-select"
                required
              >
                <option value="High School">High School</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Graduate">Graduate</option>
                <option value="Professional">Professional</option>
              </select>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
              Skills / Topics <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2 mb-2.5">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddTag(); } }}
                placeholder="e.g., Python, Data Science…"
                className="sk-input flex-1"
              />
              <button type="button" onClick={handleAddTag} className="sk-btn sk-btn-secondary sk-btn-sm gap-1.5 flex-shrink-0">
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} /> Add
              </button>
            </div>
            {tags.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No tags added. Add at least one.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span key={tag} className="sk-tag flex items-center gap-1.5">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={`Remove ${tag}`}
                    >
                      <X className="w-3 h-3" strokeWidth={2.5} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Prerequisites */}
          <div>
            <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
              Prerequisite Courses <span className="text-muted-foreground font-normal normal-case">(optional)</span>
            </label>
            {allCourses.filter((c) => c.id !== editingCourse?.id).length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No other courses available yet.</p>
            ) : (
              <div className="space-y-1 bg-surface-raised rounded-md border border-border p-3 max-h-36 overflow-y-auto">
                {allCourses
                  .filter((c) => c.id !== editingCourse?.id)
                  .map((course) => (
                    <label
                      key={course.id}
                      className="flex items-center gap-2.5 px-2 py-1.5 rounded cursor-pointer hover:bg-border/40 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPrereqs.includes(course.id)}
                        onChange={() => togglePrereq(course.id)}
                        className="w-3.5 h-3.5 rounded border-border accent-primary cursor-pointer"
                      />
                      <span className="text-sm text-foreground">{course.title}</span>
                    </label>
                  ))}
              </div>
            )}
          </div>

          {/* ── Course Materials ── */}
          <div className="border-t border-border pt-5">
            <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-4">
              Course Materials <span className="text-muted-foreground font-normal normal-case">(optional)</span>
            </p>

            {/* Add link */}
            <div className="bg-surface-raised border border-border rounded-md p-4 mb-3">
              <p className="text-xs font-medium text-muted-foreground mb-2.5 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Add a link
              </p>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                  placeholder="Paste YouTube or web link…"
                  className="sk-input flex-1 text-sm"
                />
                <select
                  value={linkType}
                  onChange={(e) => setLinkType(e.target.value)}
                  className="sk-input sk-select text-sm w-32 flex-shrink-0"
                >
                  <option value="youtube">YouTube</option>
                  <option value="web">Web</option>
                  <option value="docs">Docs</option>
                  <option value="other">Other</option>
                </select>
                <button type="button" onClick={handleAddLink} className="sk-btn sk-btn-primary sk-btn-sm flex-shrink-0">
                  Add
                </button>
              </div>
            </div>

            {/* Upload file */}
            <div className="bg-surface-raised border border-border rounded-md p-4 mb-3">
              <p className="text-xs font-medium text-muted-foreground mb-2.5 flex items-center gap-1.5">
                <FileUp className="w-3.5 h-3.5" strokeWidth={1.5} /> Upload file
              </p>
              <input
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.txt"
                disabled={saving}
                className="text-sm text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded file:border file:border-border file:text-xs file:font-medium file:bg-card file:text-foreground file:cursor-pointer hover:file:bg-surface-raised cursor-pointer w-full"
              />
            </div>

            {/* Materials list */}
            {materials.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-5 border border-dashed border-border rounded-md text-sm text-muted-foreground">
                <BookOpen className="w-4 h-4" strokeWidth={1.5} />
                No materials added yet
              </div>
            ) : (
              <div className="space-y-2">
                {materials.map((m, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-md border border-border bg-card hover:border-primary/25 transition-colors"
                  >
                    <div className="flex-shrink-0">
                      <MaterialIcon type={m.material_type} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{m.material_type}</span>
                      <p className="text-sm text-foreground truncate">{m.material_name || m.material_url}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveMaterial(i)}
                      className="sk-btn sk-btn-ghost p-1 text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0"
                      aria-label="Remove material"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Action buttons ── */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={() => onClose()}
              className="sk-btn sk-btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim() || tags.length === 0}
              className="sk-btn sk-btn-primary flex-1"
            >
              {saving ? (
                <><div className="sk-spinner w-4 h-4 flex-shrink-0" /> Saving…</>
              ) : editingCourse ? "Update Course" : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}