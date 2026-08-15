// SkillOne — Admin Dashboard
// Professional SaaS LMS design. No emojis. SVG icons via lucide-react.

import { useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";
import AddCourseModal from "../components/AddCourseModal";
import {
  Settings,
  Plus,
  Search,
  BookOpen,
  Pencil,
  Trash2,
  AlertTriangle,
  ChevronDown,
  LayoutList,
  GraduationCap,
  TrendingUp,
  ArrowLeft,
} from "lucide-react";

// ─────────────────────────────────────────────
// TYPE DEFINITIONS
// ─────────────────────────────────────────────

interface Course {
  id: string;
  title: string;
  description: string;
  difficulty_level: string;
  education_level: string;
  tags: string[];
  created_at: string;
}

// ─────────────────────────────────────────────
// LOGO SVG (shared)
// ─────────────────────────────────────────────

function SkillOneLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center flex-shrink-0">
        <svg viewBox="0 0 24 24" fill="none" width={18} height={18}>
          <path d="M12 2L2 7l10 5 10-5-10-5Z" fill="white" fillOpacity="0.9" />
          <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="2" strokeOpacity="0.7" strokeLinecap="round" />
          <path d="M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <span className="sk-logo">Skill<span>One</span></span>
    </div>
  );
}

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────

function difficultyBadge(level: string): string {
  switch (level) {
    case "Beginner":     return "sk-badge sk-badge-green";
    case "Intermediate": return "sk-badge sk-badge-amber";
    case "Advanced":     return "sk-badge sk-badge-red";
    default:             return "sk-badge sk-badge-gray";
  }
}

// ─────────────────────────────────────────────
// ADMIN DASHBOARD COMPONENT
// ─────────────────────────────────────────────

export default function AdminDashboard() {

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"recent" | "title">("recent");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // ── Data fetching ──────────────────────────

  const fetchCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from("courses")
        .select("*")
        .order("created_at", { ascending: false });
      if (err) { setError(err.message); setCourses([]); }
      else setCourses(data || []);
    } catch { setError("Failed to fetch courses"); setCourses([]); }
    finally  { setLoading(false); }
  };

  useEffect(() => { fetchCourses(); }, []);

  // ── Filter & sort ──────────────────────────

  const filteredCourses = courses
    .filter((c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => sortBy === "title" ? a.title.localeCompare(b.title) : 0);

  // ── Derived stats ──────────────────────────

  const beginnerCount = courses.filter((c) => c.difficulty_level === "Beginner").length;
  const advancedCount = courses.filter((c) => c.difficulty_level === "Advanced").length;

  // ── Handlers ──────────────────────────────

  const handleDelete = async (id: string) => {
    try {
      const { error: err } = await supabase.from("courses").delete().eq("id", id);
      if (err) throw err;
      setDeleteConfirmId(null);
      fetchCourses();
    } catch { setError("Failed to delete course"); }
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setModalOpen(true);
  };

  const handleModalClose = (refresh?: boolean) => {
    setModalOpen(false);
    setEditingCourse(null);
    if (refresh) fetchCourses();
  };

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────

  return (
    <div className="sk-page">

      {/* ── Navigation ─────────────────────── */}
      <nav className="sk-nav">
        <div className="sk-container flex items-center justify-between h-full">
          <div className="flex items-center gap-4">
            <SkillOneLogo />
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>/</span>
              <span className="flex items-center gap-1 font-medium text-foreground">
                <Settings className="w-3.5 h-3.5" strokeWidth={2} />
                Admin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#/"
              className="sk-btn sk-btn-ghost sk-btn-sm flex items-center gap-1.5 text-muted-foreground"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
              Learner View
            </a>
            <button
              id="add-course-btn"
              onClick={() => { setEditingCourse(null); setModalOpen(true); }}
              className="sk-btn sk-btn-primary sk-btn-sm"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              Add Course
            </button>
          </div>
        </div>
      </nav>

      {/* ── Main ────────────────────────────── */}
      <main className="sk-main">
        <div className="sk-container">

          {/* Page header */}
          <div className="mb-8">
            <p className="sk-section-label mb-2">Administration</p>
            <h1 className="text-3xl font-poppins font-semibold text-foreground mb-2 tracking-tight">
              Course Management
            </h1>
            <p className="text-[15px] text-muted-foreground">
              Create, edit, and organize your course library.
            </p>
          </div>

          {/* ── Stats ──────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="sk-stat-card accent-indigo">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Courses</p>
                <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-primary" strokeWidth={1.5} />
                </div>
              </div>
              <p className="text-3xl font-poppins font-bold text-foreground">{courses.length}</p>
            </div>

            <div className="sk-stat-card accent-emerald">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Beginner Level</p>
                <div className="w-8 h-8 rounded-md bg-[hsl(160_84%_39%_/_.1)] flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-[hsl(var(--success))]" strokeWidth={1.5} />
                </div>
              </div>
              <p className="text-3xl font-poppins font-bold text-foreground">{beginnerCount}</p>
            </div>

            <div className="sk-stat-card accent-amber">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Advanced Level</p>
                <div className="w-8 h-8 rounded-md bg-amber-50 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-amber-600" strokeWidth={1.5} />
                </div>
              </div>
              <p className="text-3xl font-poppins font-bold text-foreground">{advancedCount}</p>
            </div>
          </div>

          {/* ── Error banner ───────────────────── */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-6 text-sm">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={2} />
              <div>
                <p className="font-semibold">Error</p>
                <p className="text-red-600">{error}</p>
              </div>
            </div>
          )}

          {/* ── Search & sort ─────────────────── */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
              <input
                id="admin-search"
                type="text"
                placeholder="Search courses…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="sk-input pl-9"
              />
            </div>
            <div className="relative">
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "recent" | "title")}
                className="sk-input sk-select pr-9 w-full sm:w-40"
              >
                <option value="recent">Most Recent</option>
                <option value="title">A — Z</option>
              </select>
            </div>
          </div>

          {/* ── Course List ───────────────────── */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="sk-spinner w-8 h-8" />
              <p className="text-sm text-muted-foreground">Loading courses…</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="sk-empty">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <LayoutList className="w-6 h-6 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="text-[15px] font-semibold text-foreground mb-1.5">
                {courses.length === 0 ? "No courses yet" : "No results found"}
              </h3>
              <p className="text-sm text-muted-foreground mb-5 max-w-xs">
                {courses.length === 0
                  ? "Add your first course to get started."
                  : "Try a different search term."}
              </p>
              {courses.length === 0 && (
                <button
                  onClick={() => { setEditingCourse(null); setModalOpen(true); }}
                  className="sk-btn sk-btn-primary"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                  Create First Course
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="sk-card p-5 group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[15px] font-semibold text-foreground mb-1 leading-snug group-hover:text-primary transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-[13px] text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                        {course.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        <span className={difficultyBadge(course.difficulty_level)}>
                          {course.difficulty_level}
                        </span>
                        <span className="sk-badge sk-badge-gray">{course.education_level}</span>
                        {course.tags?.length > 0 && (
                          <span className="sk-badge sk-badge-gray">
                            {course.tags.length} topics
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        id={`edit-course-${course.id}`}
                        onClick={() => handleEdit(course)}
                        className="sk-btn sk-btn-secondary sk-btn-sm gap-1.5"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={2} />
                        Edit
                      </button>
                      <button
                        id={`delete-course-${course.id}`}
                        onClick={() => setDeleteConfirmId(
                          deleteConfirmId === course.id ? null : course.id
                        )}
                        className="sk-btn sk-btn-sm gap-1.5 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:border-red-300 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* Tags */}
                  {course.tags && course.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-border">
                      {course.tags.map((tag) => (
                        <span key={tag} className="sk-tag">{tag}</span>
                      ))}
                    </div>
                  )}

                  {/* Delete confirmation */}
                  {deleteConfirmId === course.id && (
                    <div className="mt-3 pt-3 border-t border-border flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-sm text-red-600">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
                        <span>Delete "<span className="font-medium">{course.title}</span>"? This cannot be undone.</span>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="sk-btn sk-btn-ghost sk-btn-sm"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleDelete(course.id)}
                          className="sk-btn sk-btn-danger sk-btn-sm"
                        >
                          Confirm Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* ── Add / Edit Course Modal ─────────── */}
      {modalOpen && (
        <AddCourseModal
          {...({
            editingCourse,
            onClose: () => handleModalClose(),
            onCourseAdded: () => handleModalClose(true),
          } as any)}
        />
      )}
    </div>
  );
}