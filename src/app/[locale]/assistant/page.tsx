import GuidedAssistant from "@/components/GuidedAssistant"

export const metadata = {robots: {index: false, follow: true}, title: "Guided assistant | TeacherSathi", description: "Find classroom resources by class, subject and chapter using preset questions."}

export default function AssistantPage() {
  return <GuidedAssistant />
}
