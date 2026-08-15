// SkillOne — Create Learning Path Modal
// Professional SaaS LMS design. No emojis. SVG icons via lucide-react.

import { useState, useEffect } from "react";
import { supabase } from "../services/supabaseClient";
import {
  saveLearnerProfile,
  getLearnerProfile,
  fetchCareerSuggestions,
  fetchSkillSuggestions,
  fetchInterestSuggestions,
  generateLearningPath,
  logCareerGoal,
} from "../services/learningPathService";
import {
  X,
  AlertTriangle,
  Plus,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Target,
  Zap,
  Heart,
  CheckCircle2,
  Loader2,
} from "lucide-react";

// ─────────────────────────────────────────────
// TYPE DEFINITIONS
// ─────────────────────────────────────────────

interface CreateLearningPathModalProps {
  learnerId: string;
  onClose: () => void;
  onPathCreated?: () => void;
}

// ─────────────────────────────────────────────
// STEP CONFIG
// ─────────────────────────────────────────────

const STEPS = [
  { id: 1, label: "Profile",  Icon: Target },
  { id: 2, label: "Skills",   Icon: Zap    },
  { id: 3, label: "Interests",Icon: Heart  },
];

// ─────────────────────────────────────────────
// CREATE LEARNING PATH MODAL COMPONENT
// ─────────────────────────────────────────────

export default function CreateLearningPathModal({
  learnerId,
  onClose,
  onPathCreated,
}: CreateLearningPathModalProps) {

  // ── State ──────────────────────────────────

  const [careerGoal,             setCareerGoal]             = useState("");
  const [careerSuggestions,      setCareerSuggestions]      = useState<string[]>([]);
  const [showCareerSuggestions,  setShowCareerSuggestions]  = useState(false);

  const [educationLevel,  setEducationLevel]  = useState("Undergraduate");
  const [skillInput,      setSkillInput]      = useState("");
  const [skillSuggestions,setSkillSuggestions]= useState<string[]>([]);
  const [showSkillSuggestions, setShowSkillSuggestions] = useState(false);
  const [skills,          setSkills]          = useState<string[]>([]);

  const [interestInput,         setInterestInput]         = useState("");
  const [interestSuggestions,   setInterestSuggestions]   = useState<string[]>([]);
  const [showInterestSuggestions,setShowInterestSuggestions] = useState(false);
  const [interests,             setInterests]             = useState<string[]>([]);

  const [proficiency, setProficiency] = useState("Beginner");
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");
  const [step,        setStep]        = useState(1);

  // ── Load saved profile ─────────────────────

  useEffect(() => {
    const loadProfile = async () => {
      const profile = await getLearnerProfile(learnerId);
      if (profile) {
        setCareerGoal(profile.career_goal || "");
        setEducationLevel(profile.education_level || "Undergraduate");
        setSkills(profile.desired_skills || []);
        setInterests(profile.interests || []);
        setProficiency(profile.proficiency_level || "Beginner");
      }
    };
    loadProfile();
  }, [learnerId]);

  // ── Career goal ────────────────────────────

  const handleCareerInput = async (value: string) => {
    setCareerGoal(value);
    if (value.length > 1) {
      try {
        const suggestions = await fetchCareerSuggestions(value);
        setCareerSuggestions(suggestions);
        setShowCareerSuggestions(true);
      } catch { /* ignore */ }
    } else {
      setShowCareerSuggestions(false);
    }
  };

  const selectCareerGoal = (suggestion: string) => {
    setCareerGoal(suggestion);
    setShowCareerSuggestions(false);
  };

  // ── Skills ─────────────────────────────────

  const handleSkillInput = async (value: string) => {
    setSkillInput(value);
    if (value.length > 1) {
      try {
        const suggestions = await fetchSkillSuggestions(value);
        setSkillSuggestions(suggestions);
        setShowSkillSuggestions(true);
      } catch { /* ignore */ }
    } else {
      setShowSkillSuggestions(false);
    }
  };

  const addSkill = (skill?: string) => {
    const s = skill || skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setSkillInput("");
      setShowSkillSuggestions(false);
    }
  };

  const removeSkill = (skill: string) => setSkills(skills.filter((s) => s !== skill));

  // ── Interests ──────────────────────────────

  const handleInterestInput = async (value: string) => {
    setInterestInput(value);
    if (value.length > 1) {
      try {
        const suggestions = await fetchInterestSuggestions(value);
        setInterestSuggestions(suggestions);
        setShowInterestSuggestions(true);
      } catch { /* ignore */ }
    } else {
      setShowInterestSuggestions(false);
    }
  };

  const addInterest = (interest?: string) => {
    const i = interest || interestInput.trim();
    if (i && !interests.includes(i)) {
      setInterests([...interests, i]);
      setInterestInput("");
      setShowInterestSuggestions(false);
    }
  };

  const removeInterest = (interest: string) => setInterests(interests.filter((i) => i !== interest));

  // ── Navigation ─────────────────────────────

  const handleNext = () => {
    setError("");
    if (step === 1 && !careerGoal.trim()) { setError("Please enter your career goal"); return; }
    if (step === 2 && skills.length === 0) { setError("Please add at least one skill"); return; }
    setStep(step + 1);
  };

  // ── Submission ─────────────────────────────

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!careerGoal.trim()) { setError("Please enter a career goal"); return; }
    if (skills.length === 0) { setError("Please add at least one skill"); return; }

    setLoading(true);
    try {
      await saveLearnerProfile(learnerId, {
        career_goal: careerGoal, education_level: educationLevel,
        skills, interests, proficiency_level: proficiency,
      });
      const pathData = await generateLearningPath(
        { careerGoal, educationLevel, skills, interests, proficiencyLevel: proficiency },
        learnerId
      );
      onPathCreated?.();
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to generate learning path");
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────

  return (
    <div className="sk-overlay" onClick={onClose}>
      <div className="sk-modal w-full max-w-xl" onClick={(e) => e.stopPropagation()}>

        {/* ── Header ── */}
        <div className="sticky top-0 flex items-start justify-between p-6 border-b border-border bg-card z-10">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Create Your Learning Path</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Step {step} of {STEPS.length} — Personalized AI roadmap
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="sk-btn sk-btn-ghost p-1.5 -mt-0.5 -mr-1 rounded-md"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* ── Progress stepper ── */}
        <div className="px-6 pt-5 pb-2">
          <div className="flex items-center gap-0">
            {STEPS.map((s, idx) => {
              const Icon = s.Icon;
              const isActive   = step === s.id;
              const isComplete = step > s.id;
              return (
                <div key={s.id} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold
                      transition-all duration-200
                      ${isComplete ? "bg-[hsl(var(--success))] text-white"
                        : isActive ? "bg-primary text-white"
                        : "bg-surface-raised text-muted-foreground border border-border"}
                    `}>
                      {isComplete ? <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} /> : <Icon className="w-4 h-4" strokeWidth={1.5} />}
                    </div>
                    <span className={`text-[10px] font-medium ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                      {s.label}
                    </span>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div className={`flex-1 h-px mx-2 mb-4 transition-colors ${step > s.id ? "bg-[hsl(var(--success))]" : "bg-border"}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Form ── */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
              <p>{error}</p>
            </div>
          )}

          {/* ── STEP 1: Profile ── */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">

              {/* Career goal */}
              <div>
                <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
                  Career Goal <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={careerGoal}
                    onChange={(e) => handleCareerInput(e.target.value)}
                    onBlur={() => setTimeout(() => setShowCareerSuggestions(false), 150)}
                    placeholder="e.g., Data Scientist, Full Stack Developer…"
                    className="sk-input"
                    autoFocus
                  />
                  {showCareerSuggestions && careerSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-md z-20 max-h-44 overflow-y-auto">
                      {careerSuggestions.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onMouseDown={() => selectCareerGoal(s)}
                          className="w-full text-left px-4 py-2.5 text-sm text-foreground hover:bg-surface-raised transition-colors border-b border-border last:border-b-0"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Education level */}
              <div>
                <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
                  Education Level
                </label>
                <select
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  className="sk-input sk-select"
                >
                  <option value="High School">High School</option>
                  <option value="Undergraduate">Undergraduate</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Professional">Professional</option>
                </select>
              </div>

              {/* Proficiency */}
              <div>
                <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
                  Current Proficiency
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["Beginner", "Intermediate", "Advanced"].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setProficiency(level)}
                      className={`
                        py-2.5 px-3 rounded-md border text-sm font-medium transition-all
                        ${proficiency === level
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:border-primary/40 hover:bg-surface-raised"}
                      `}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 2: Skills ── */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
                  Skills to Learn <span className="text-red-500">*</span>
                </label>
                <div className="relative mb-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => handleSkillInput(e.target.value)}
                      onBlur={() => setTimeout(() => setShowSkillSuggestions(false), 150)}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
                      placeholder="e.g., Python, Machine Learning, React…"
                      className="sk-input flex-1"
                      autoFocus
                    />
                    <button type="button" onClick={() => addSkill()} className="sk-btn sk-btn-primary sk-btn-sm gap-1.5 flex-shrink-0">
                      <Plus className="w-3.5 h-3.5" strokeWidth={2.5} /> Add
                    </button>
                  </div>
                  {showSkillSuggestions && skillSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-md z-20 max-h-44 overflow-y-auto">
                      {skillSuggestions.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onMouseDown={() => addSkill(s)}
                          className="w-full text-left px-4 py-2.5 text-sm text-foreground hover:bg-surface-raised transition-colors border-b border-border last:border-b-0"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {skills.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic">No skills added yet. Add at least one to continue.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((skill) => (
                      <span key={skill} className="sk-badge sk-badge-indigo flex items-center gap-1.5 py-1.5 px-3">
                        <CheckCircle2 className="w-3 h-3" strokeWidth={2.5} />
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="text-primary/60 hover:text-primary transition-colors"
                          aria-label={`Remove ${skill}`}
                        >
                          <X className="w-3 h-3" strokeWidth={2.5} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── STEP 3: Interests + Summary ── */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <label className="block text-xs font-semibold text-foreground uppercase tracking-wide mb-1.5">
                  Interests <span className="text-muted-foreground font-normal normal-case">(optional — helps personalize further)</span>
                </label>
                <div className="relative mb-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={interestInput}
                      onChange={(e) => handleInterestInput(e.target.value)}
                      onBlur={() => setTimeout(() => setShowInterestSuggestions(false), 150)}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addInterest(); } }}
                      placeholder="e.g., AI, Cloud Computing, Open Source…"
                      className="sk-input flex-1"
                      autoFocus
                    />
                    <button type="button" onClick={() => addInterest()} className="sk-btn sk-btn-secondary sk-btn-sm gap-1.5 flex-shrink-0">
                      <Plus className="w-3.5 h-3.5" strokeWidth={2.5} /> Add
                    </button>
                  </div>
                  {showInterestSuggestions && interestSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-md z-20 max-h-44 overflow-y-auto">
                      {interestSuggestions.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onMouseDown={() => addInterest(s)}
                          className="w-full text-left px-4 py-2.5 text-sm text-foreground hover:bg-surface-raised transition-colors border-b border-border last:border-b-0"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {interests.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {interests.map((interest) => (
                      <span key={interest} className="sk-badge sk-badge-green flex items-center gap-1.5 py-1.5 px-3">
                        {interest}
                        <button
                          type="button"
                          onClick={() => removeInterest(interest)}
                          className="text-[hsl(var(--success))]/60 hover:text-[hsl(var(--success))] transition-colors"
                          aria-label={`Remove ${interest}`}
                        >
                          <X className="w-3 h-3" strokeWidth={2.5} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Profile summary */}
              <div className="bg-surface-raised border border-border rounded-md p-4">
                <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-3">Profile Summary</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Career Goal</span>
                    <span className="font-medium text-foreground text-right max-w-[60%] truncate">{careerGoal || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Education</span>
                    <span className="font-medium text-foreground">{educationLevel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Proficiency</span>
                    <span className="font-medium text-foreground">{proficiency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Skills</span>
                    <span className="font-medium text-foreground">{skills.length} added</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Interests</span>
                    <span className="font-medium text-foreground">{interests.length} added</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Navigation buttons ── */}
          <div className="flex gap-3 pt-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => { setError(""); setStep(step - 1); }}
                className="sk-btn sk-btn-secondary gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2} /> Back
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="sk-btn sk-btn-primary flex-1 gap-1.5"
              >
                Continue <ChevronRight className="w-4 h-4" strokeWidth={2} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading || skills.length === 0}
                className="sk-btn sk-btn-primary flex-1 gap-2"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} /> Generating path…</>
                ) : (
                  <><Sparkles className="w-4 h-4" strokeWidth={2} /> Generate My Path</>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="sk-btn sk-btn-ghost"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}