// SkillOne — Learner Dashboard
// Professional SaaS LMS design. No emojis. SVG icons via lucide-react.

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import CreateLearningPathModal from "../components/CreateLearningPathModal";
import {
  BookOpen,
  Route,
  Search,
  ChevronDown,
  ArrowRight,
  Plus,
  Layers,
  Sparkles,
  LayoutGrid,
  CalendarDays,
  X,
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
  prerequisite_course_ids?: string[];
}

interface LearningPath {
  id: string;
  learner_id: string;
  course_sequence: string[];
  relevance_scores: Record<string, number>;
  reasoning: string;
  created_at: string;
}

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────

function difficultyBadge(level: string) {
  switch (level) {
    case "Beginner":
      return "sk-badge sk-badge-green";
    case "Intermediate":
      return "sk-badge sk-badge-amber";
    case "Advanced":
      return "sk-badge sk-badge-red";
    default:
      return "sk-badge sk-badge-gray";
  }
}

// ─────────────────────────────────────────────
// LOGO SVG
// ─────────────────────────────────────────────

function SkillOneLogo() {
  return (
    <div className="flex items-center gap-2.5">
      {/* Icon mark */}
      <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center flex-shrink-0">
        <svg viewBox="0 0 24 24" fill="none" className="w-4.5 h-4.5" width={18} height={18}>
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
// LEARNER DASHBOARD COMPONENT
// ─────────────────────────────────────────────

export default function LearnerDashboard() {
  const navigate = useNavigate();

  const [learnerId] = useState(() => {
    const stored = localStorage.getItem("learner_id");
    if (stored) return stored;
    const newId = `learner_${Date.now()}`;
    localStorage.setItem("learner_id", newId);
    return newId;
  });

  const [courses, setCourses] = useState<Course[]>([]);
  const [learningPaths, setLearningPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("All");

  // ── Data fetching ──────────────────────────

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: coursesData, error: coursesError } = await supabase
        .from("courses")
        .select("id, title, description, difficulty_level, education_level, tags, prerequisite_course_ids");
      if (coursesError) throw coursesError;
      setCourses(coursesData || []);

      const { data: pathsData, error: pathsError } = await supabase
        .from("learning_paths")
        .select("*")
        .eq("learner_id", learnerId)
        .order("created_at", { ascending: false });
      if (!pathsError) setLearningPaths(pathsData || []);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [learnerId]);

  // ── Filter logic ───────────────────────────

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty =
      filterDifficulty === "All" || course.difficulty_level === filterDifficulty;
    return matchesSearch && matchesDifficulty;
  });

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────

  return (
    <div className="sk-page">

      {/* ── Navigation ─────────────────────── */}
      <nav className="sk-nav">
        <div className="sk-container flex items-center justify-between h-full">
          <SkillOneLogo />

          <div className="flex items-center gap-3">
            <a
              href="#/admin"
              className="sk-btn sk-btn-ghost sk-btn-sm hidden sm:inline-flex text-muted-foreground hover:text-foreground"
            >
              Admin
            </a>
            <button
              id="create-path-btn"
              onClick={() => setModalOpen(true)}
              className="sk-btn sk-btn-primary sk-btn-sm"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              <span>Create Path</span>
            </button>
          </div>
        </div>
      </nav>

      {/* ── Main ────────────────────────────── */}
      <main className="sk-main">
        <div className="sk-container">

          {/* Page header */}
          <div className="mb-10">
            <p className="sk-section-label mb-2">Dashboard</p>
            <h1 className="text-3xl font-poppins font-semibold text-foreground mb-2 tracking-tight">
              Your Learning Journey
            </h1>
            <p className="text-[15px] text-muted-foreground max-w-xl">
              Follow personalized AI-generated roadmaps to master new technical skills at your own pace.
            </p>
          </div>

          {/* ── My Learning Paths ──────────────────── */}
          <section className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <Route className="w-4 h-4 text-primary" strokeWidth={2} />
                <h2 className="text-base font-semibold text-foreground">My Learning Paths</h2>
                {learningPaths.length > 0 && (
                  <span className="sk-badge sk-badge-indigo">{learningPaths.length}</span>
                )}
              </div>
            </div>

            {learningPaths.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {learningPaths.map((path, index) => (
                  <div
                    key={path.id}
                    className="sk-card p-6 group cursor-pointer"
                    onClick={() => navigate(`/learning-path/${path.id}`)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                          <Layers className="w-4 h-4 text-primary" strokeWidth={2} />
                        </div>
                        <span className="sk-badge sk-badge-indigo">Path {index + 1}</span>
                      </div>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5" strokeWidth={1.5} />
                        {new Date(path.created_at).toLocaleDateString("en-US", {
                          month: "short", day: "numeric", year: "numeric",
                        })}
                      </span>
                    </div>

                    <h3 className="text-[15px] font-semibold text-foreground mb-1.5">
                      Personalized Roadmap
                    </h3>

                    <p className="text-[13px] text-muted-foreground mb-4 line-clamp-2 italic leading-relaxed">
                      "{path.reasoning}"
                    </p>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                        {path.course_sequence?.length || 0} courses
                      </span>
                      <span className="text-xs font-medium text-primary group-hover:underline flex items-center gap-1 transition-colors">
                        View path <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="sk-empty">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Route className="w-6 h-6 text-primary" strokeWidth={1.5} />
                </div>
                <h3 className="text-[15px] font-semibold text-foreground mb-1.5">No learning paths yet</h3>
                <p className="text-sm text-muted-foreground mb-5 max-w-xs">
                  Generate your first AI-personalized learning roadmap by clicking the button below.
                </p>
                <button
                  onClick={() => setModalOpen(true)}
                  className="sk-btn sk-btn-primary"
                >
                  <Sparkles className="w-4 h-4" strokeWidth={2} />
                  Create Your First Path
                </button>
              </div>
            )}
          </section>

          {/* ── Discover Courses ─────────────────── */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <LayoutGrid className="w-4 h-4 text-primary" strokeWidth={2} />
                <h2 className="text-base font-semibold text-foreground">Course Library</h2>
              </div>
              <span className="text-xs text-muted-foreground">
                {filteredCourses.length} available
              </span>
            </div>

            {/* Search & filter */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                <input
                  id="course-search"
                  type="text"
                  placeholder="Search courses by title or description…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="sk-input pl-9"
                />
              </div>
              <div className="relative">
                <select
                  id="difficulty-filter"
                  value={filterDifficulty}
                  onChange={(e) => setFilterDifficulty(e.target.value)}
                  className="sk-input sk-select pr-9 w-full sm:w-44"
                >
                  <option value="All">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            {/* Loading */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <div className="sk-spinner w-8 h-8" />
                <p className="text-sm text-muted-foreground">Loading courses…</p>
              </div>
            ) : filteredCourses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCourses.map((course) => (
                  <div
                    key={course.id}
                    id={`course-${course.id}`}
                    onClick={() => setSelectedCourse(course)}
                    className="sk-card p-5 cursor-pointer group"
                  >
                    <h3 className="text-[14px] font-semibold text-foreground mb-2 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                      {course.title}
                    </h3>

                    <p className="text-[13px] text-muted-foreground mb-4 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <span className={difficultyBadge(course.difficulty_level)}>
                        {course.difficulty_level}
                      </span>
                      <span className="sk-badge sk-badge-gray">
                        {course.education_level}
                      </span>
                    </div>

                    {course.tags && course.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {course.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="sk-tag">{tag}</span>
                        ))}
                        {course.tags.length > 2 && (
                          <span className="sk-tag text-muted-foreground">+{course.tags.length - 2}</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="sk-empty">
                <Search className="w-8 h-8 text-muted-foreground mb-3" strokeWidth={1} />
                <p className="text-sm text-muted-foreground">No courses match your search</p>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* ── Course Detail Modal ─────────────── */}
      {selectedCourse && (
        <div
          className="sk-overlay"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="sk-modal w-full max-w-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between p-6 border-b border-border sticky top-0 bg-card">
              <div>
                <h2 className="text-lg font-semibold text-foreground leading-snug pr-6">
                  {selectedCourse.title}
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">Course Details</p>
              </div>
              <button
                onClick={() => setSelectedCourse(null)}
                className="sk-btn sk-btn-ghost p-1.5 -mt-0.5 -mr-1 rounded-md flex-shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              <div>
                <p className="sk-section-label mb-2">About this course</p>
                <p className="text-sm text-foreground leading-relaxed">{selectedCourse.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface-raised rounded-md p-4 border border-border">
                  <p className="text-xs text-muted-foreground mb-1">Difficulty</p>
                  <p className="text-sm font-semibold text-foreground">{selectedCourse.difficulty_level}</p>
                </div>
                <div className="bg-surface-raised rounded-md p-4 border border-border">
                  <p className="text-xs text-muted-foreground mb-1">Education Level</p>
                  <p className="text-sm font-semibold text-foreground">{selectedCourse.education_level}</p>
                </div>
              </div>

              {selectedCourse.tags && selectedCourse.tags.length > 0 && (
                <div>
                  <p className="sk-section-label mb-2">Topics</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCourse.tags.map((tag) => (
                      <span key={tag} className="sk-tag">{tag}</span>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => setSelectedCourse(null)}
                className="sk-btn sk-btn-secondary w-full"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Create Path Modal ───────────────── */}
      {modalOpen && (
        <CreateLearningPathModal
          learnerId={learnerId}
          onClose={() => setModalOpen(false)}
          onPathCreated={() => {
            setModalOpen(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
}