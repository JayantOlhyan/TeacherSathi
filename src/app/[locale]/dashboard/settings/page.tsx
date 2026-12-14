"use client";

import { WorkspaceHeading } from "../activity/WorkspaceHeading";
import { useState, useEffect } from "react";
import { User, Save, CheckCircle2, Monitor } from "lucide-react";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Input } from "@/components/ui";

export default function SettingsPage() {
  const [name, setName] = useState("Teacher");
  const [schoolName, setSchoolName] = useState("");
  const [udiseCode, setUdiseCode] = useState("");
  const [language, setLanguage] = useState("en");
  const [classroomTheme, setClassroomTheme] = useState("dark");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const storedName = localStorage.getItem("last_sathi_teacher_name");
    const storedSchool = localStorage.getItem("last_sathi_school_name");
    const storedUdise = localStorage.getItem("last_sathi_school_code");
    const storedLang = localStorage.getItem("last_sathi_language");

    if (storedName) setName(storedName);
    if (storedSchool) setSchoolName(storedSchool);
    if (storedUdise) setUdiseCode(storedUdise);
    const theme = localStorage.getItem("classroom_display_theme");
    if (theme === "dark" || theme === "light") setClassroomTheme(theme);
    if (storedLang) setLanguage(storedLang);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("last_sathi_teacher_name", name);
    localStorage.setItem("last_sathi_school_name", schoolName);
    localStorage.setItem("last_sathi_school_code", udiseCode);
    localStorage.setItem("last_sathi_language", language);
    localStorage.setItem("classroom_display_theme", classroomTheme);

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      <WorkspaceHeading
        title={["Display settings", "डिस्प्ले सेटिंग"]}
        description={["Set your teaching language, school details and board theme on this device.", "इस डिवाइस पर शिक्षण भाषा, स्कूल का विवरण और बोर्ड की थीम चुनें।"]}
      />

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#0F5B38]" />
              Teacher Profile &amp; School
            </CardTitle>
            <CardDescription>
              Your profile information helps customize generated worksheets and lesson plans.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Anjali Sharma"
              />
              <Input
                label="UDISE / School Code"
                value={udiseCode}
                onChange={(e) => setUdiseCode(e.target.value)}
                placeholder="e.g. UDISE-060201"
              />
            </div>
            <Input
              label="School Name"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="e.g. Government Model Senior Secondary School"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="w-5 h-5 text-[#0F5B38]" />
              Classroom display
            </CardTitle>
            <CardDescription>
              Adjust high-contrast settings to reduce glare in your school classroom.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-classroomTheme" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Default Smartboard Theme
                </label>
                <select id="profile-classroomTheme"
                  value={classroomTheme}
                  onChange={(e) => setClassroomTheme(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                >
                  <option value="dark">Low-Glare Slate Dark (Recommended)</option>
                  <option value="light">High-Contrast Daylight Light</option>
                </select>
              </div>

              <div>
                <label htmlFor="profile-language" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Primary Teaching Language
                </label>
                <select id="profile-language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                >
                  <option value="en">English (Bilingual Notes)</option>
                  <option value="hi">हिंदी (Devanagari)</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between pt-2">
          {isSaved ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Saved on this device.
            </span>
          ) : (
            <span />
          )}

          <Button type="submit" size="default" icon={<Save className="w-4 h-4" />}>
            Save Preferences
          </Button>
        </div>
      </form>
    </div>
  );
}
