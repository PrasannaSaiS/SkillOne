// SkillOne — Learning Path View
// Professional SaaS LMS design. No emojis. SVG icons via lucide-react.

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  fetchLearningPaths,
  fetchCoursesByIds,
  fetchCourseMaterials,
  trackCourseInteraction,
} from "../services/learningPathService";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  FolderOpen,
  Layers,
  MessageSquareQuote,
  AlertCircle,
  X,
  Tag,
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

interface Material {
  id: string;
  material_type: string;
  material_url: string;
  material_name: string | null;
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
// LEARNING PATH VIEW COMPONENT
// ─────────────────────────────────────────────

export default function LearningPathView() {
  const { pathId } = useParams<{ pathId?: string }>();
  const navigate = useNavigate();

  const [learnerId] = useState(() => localStorage.getItem("learner_id") || "");
  const [path, setPath] = useState<LearningPath | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loadingMaterials, setLoadingMaterials] = useState(false);
  const [completedCourses, setCompletedCourses] = useState<Set<string>>(new Set());

  // ── Data fetching ──────────────────────────

  const loadPathData = async () => {
    try {
      setLoading(true);
      const paths = await fetchLearningPaths(learnerId);
      let targetPath: LearningPath | null = null;
      if (pathId) targetPath = paths.find((p: LearningPath) => p.id === pathId) || null;
      else         targetPath = paths[0] || null;

      if (!targetPath) { navigate("/learner"); return; }
      setPath(targetPath);

      const courseData = await fetchCoursesByIds(targetPath.course_sequence);
      const sortedCourses = targetPath.course_sequence.flatMap((id: string) => {
        const course = courseData.find((c: any) => c.id === id);
        if (!course) return [];
        return [{ id: course.id, title: course.title, description: course.description,
          difficulty_level: course.difficulty_level, education_level: course.education_level,
          tags: course.tags || [], prerequisite_course_ids: course.prerequisite_course_ids || [] }];
      });
      setCourses(sortedCourses);
    } catch { navigate("/learner"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadPathData(); }, [pathId, learnerId]);

  // ── Handlers ──────────────────────────────

  const handleOpenCourse = async (course: Course) => {
    setSelectedCourse(course);
    setLoadingMaterials(true);
    try {
      const mats = await fetchCourseMaterials(course.id);
      setMaterials(mats);
      await trackCourseInteraction(learnerId, course.id, "viewed");
    } catch { /* silently fail */ }
    finally { setLoadingMaterials(false); }
  };

  const handleMarkComplete = (courseId: string) => {
    setCompletedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) next.delete(courseId);
      else next.add(courseId);
      return next;
    });
  };

  const progressPct = courses.length
    ? Math.round((completedCourses.size / courses.length) * 100)
    : 0;

  // ─────────────────────────────────────────────
  // LOADING STATE
  // ─────────────────────────────────────────────

  if (loading) {
    return (
      <div className="sk-page flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="sk-spinner w-10 h-10" />
          <p className="text-sm text-muted-foreground">Loading your learning path…</p>
        </div>
      </div>
    );
  }

  if (!path || courses.length === 0) {
    return (
      <div className="sk-page flex items-center justify-center min-h-screen p-4">
        <div className="sk-empty max-w-sm w-full">
          <div className="w-14 h-14 rounded-xl bg-red-50 flex items-center justify-center mb-4">
            <AlertCircle className="w-7 h-7 text-red-500" strokeWidth={1.5} />
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">Path Not Found</h2>
          <p className="text-sm text-muted-foreground mb-5">
            This learning path doesn't exist or has been removed.
          </p>
          <button onClick={() => navigate("/learner")} className="sk-btn sk-btn-primary">
            <ArrowLeft className="w-4 h-4" strokeWidth={2} />
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const beginnerCount = courses.filter((c) => c.difficulty_level === "Beginner").length;
  const uniqueTags = [...new Set(courses.flatMap((c) => c.tags || []))];

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────

  return (
    <div className="sk-page">

      {/* ── Navigation ─────────────────────── */}
      <nav className="sk-nav">
        <div className="sk-container flex items-center justify-between h-full">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/learner")}
              className="sk-btn sk-btn-ghost sk-btn-sm flex items-center gap-1.5 text-muted-foreground"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <span className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>/</span>
              <span className="flex items-center gap-1 font-medium text-foreground">
                <Layers className="w-3.5 h-3.5" strokeWidth={2} />
                Learning Path
              </span>
            </span>
          </div>

          <SkillOneLogo />

          {/* Progress pill */}
          <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-28 h-1.5 bg-surface-raised rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-xs font-medium text-foreground">{progressPct}%</span>
          </div>
        </div>
      </nav>

      {/* ── Main ────────────────────────────── */}
      <main className="sk-main">
        <div className="sk-container max-w-4xl">

          {/* Page header */}
          <div className="mb-8">
            <p className="sk-section-label mb-2">Your Personalized Roadmap</p>
            <h1 className="text-3xl font-poppins font-semibold text-foreground mb-2 tracking-tight">
              Learning Path
            </h1>
            <p className="text-[15px] text-muted-foreground">
              Follow this AI-curated sequence to reach your learning goals systematically.
            </p>
          </div>

          {/* ── Progress card ──────────────────── */}
          <div className="sk-card p-5 mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-foreground">Overall Progress</span>
              <span className="text-sm font-semibold text-primary">{progressPct}%</span>
            </div>
            <div className="sk-progress-track h-2 mb-3">
              <div
                className="sk-progress-fill h-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{completedCourses.size} of {courses.length} courses completed</span>
              <span>{beginnerCount} beginner · {uniqueTags.length} topics</span>
            </div>
          </div>

          {/* ── Reasoning quote ────────────────── */}
          <div className="sk-quote mb-8">
            <div className="flex items-start gap-3">
              <MessageSquareQuote className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-xs font-semibold text-primary mb-1 uppercase tracking-wide">Why this path</p>
                <p className="text-[14px] text-foreground leading-relaxed italic">{path.reasoning}</p>
              </div>
            </div>
          </div>

          {/* ── Stats ─────────────────────────── */}
          <div className="grid grid-cols-3 gap-3 mb-10">
            <div className="sk-stat-card accent-indigo py-4">
              <p className="text-xs text-muted-foreground mb-1">Courses</p>
              <p className="text-2xl font-poppins font-bold text-foreground">{courses.length}</p>
            </div>
            <div className="sk-stat-card accent-emerald py-4">
              <p className="text-xs text-muted-foreground mb-1">Beginner</p>
              <p className="text-2xl font-poppins font-bold text-foreground">{beginnerCount}</p>
            </div>
            <div className="sk-stat-card accent-amber py-4">
              <p className="text-xs text-muted-foreground mb-1">Topics</p>
              <p className="text-2xl font-poppins font-bold text-foreground">{uniqueTags.length}</p>
            </div>
          </div>

          {/* ── Course Sequence ────────────────── */}
          <section>
            <div className="flex items-center gap-2.5 mb-6">
              <BookOpen className="w-4 h-4 text-primary" strokeWidth={2} />
              <h2 className="text-base font-semibold text-foreground">Course Sequence</h2>
              <span className="sk-badge sk-badge-gray">{courses.length} courses</span>
            </div>

            {/* Timeline */}
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-[17px] top-9 bottom-9 w-px bg-border" />

              <div className="space-y-4">
                {courses.map((course, index) => {
                  const isCompleted = completedCourses.has(course.id);
                  const relevance = path.relevance_scores[course.id];

                  return (
                    <div key={course.id} className="relative flex gap-4">
                      {/* Step indicator */}
                      <div className={`
                        relative z-10 flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center
                        text-xs font-bold border-2 border-background shadow-sm
                        transition-all duration-200
                        ${isCompleted
                          ? "bg-[hsl(var(--success))] text-white"
                          : "bg-primary text-white"
                        }
                      `}>
                        {isCompleted
                          ? <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                          : index + 1
                        }
                      </div>

                      {/* Course card */}
                      <div
                        id={`path-course-${course.id}`}
                        onClick={() => handleOpenCourse(course)}
                        className={`
                          sk-card flex-1 p-5 cursor-pointer group
                          ${isCompleted ? "opacity-75" : ""}
                        `}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                          <div className="flex-1 min-w-0">
                            <h3 className={`
                              text-[15px] font-semibold leading-snug mb-1 transition-colors
                              ${isCompleted ? "line-through text-muted-foreground" : "text-foreground group-hover:text-primary"}
                            `}>
                              {course.title}
                            </h3>
                            <p className="text-[13px] text-muted-foreground line-clamp-2 leading-relaxed">
                              {course.description}
                            </p>
                          </div>

                          {/* Mark complete button */}
                          <button
                            id={`complete-${course.id}`}
                            onClick={(e) => { e.stopPropagation(); handleMarkComplete(course.id); }}
                            className={`
                              sk-btn sk-btn-sm flex-shrink-0 gap-1.5 transition-all
                              ${isCompleted
                                ? "bg-[hsl(var(--success))] text-white hover:bg-[hsl(160_84%_34%)]"
                                : "sk-btn-secondary"
                              }
                            `}
                          >
                            {isCompleted
                              ? <><CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} /> Completed</>
                              : <><Circle className="w-3.5 h-3.5" strokeWidth={1.5} /> Mark Done</>
                            }
                          </button>
                        </div>

                        {/* Badges */}
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          <span className={difficultyBadge(course.difficulty_level)}>
                            {course.difficulty_level}
                          </span>
                          <span className="sk-badge sk-badge-gray">{course.education_level}</span>
                        </div>

                        {/* Tags */}
                        {course.tags && course.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {course.tags.slice(0, 3).map((tag) => (
                              <span key={tag} className="sk-tag">{tag}</span>
                            ))}
                            {course.tags.length > 3 && (
                              <span className="sk-tag text-muted-foreground">+{course.tags.length - 3}</span>
                            )}
                          </div>
                        )}

                        {/* Relevance bar */}
                        {relevance && (
                          <div className="pt-3 border-t border-border">
                            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                              <span>Relevance match</span>
                              <span className="font-medium text-foreground">{Math.round(relevance * 100)}%</span>
                            </div>
                            <div className="sk-progress-track h-1.5">
                              <div
                                className="sk-progress-fill h-full opacity-60"
                                style={{ width: `${relevance * 100}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <button
                          onClick={() => handleOpenCourse(course)}
                          className="mt-3 text-xs font-medium text-primary hover:underline flex items-center gap-1 transition-colors"
                        >
                          View details
                          <ExternalLink className="w-3 h-3" strokeWidth={2} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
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
                <p className="sk-section-label mb-2">About</p>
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
                  <p className="sk-section-label mb-2">Topics Covered</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCourse.tags.map((tag) => (
                      <span key={tag} className="sk-tag">{tag}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Materials */}
              <div>
                <p className="sk-section-label mb-3">Course Materials</p>
                {loadingMaterials ? (
                  <div className="flex flex-col items-center gap-2 py-6">
                    <div className="sk-spinner w-6 h-6" />
                    <p className="text-xs text-muted-foreground">Loading materials…</p>
                  </div>
                ) : materials.length > 0 ? (
                  <div className="space-y-2">
                    {materials.map((material) => (
                      <a
                        key={material.id}
                        href={material.material_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 rounded-md border border-border hover:bg-surface-raised hover:border-primary/30 transition-all group"
                      >
                        <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-4 h-4 text-primary" strokeWidth={1.5} />
                        </div>
                        <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors flex-1 truncate">
                          {material.material_name || material.material_type}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" strokeWidth={1.5} />
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground py-3 px-4 bg-surface-raised rounded-md">
                    <FolderOpen className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                    No materials available for this course
                  </div>
                )}
              </div>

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
    </div>
  );
}