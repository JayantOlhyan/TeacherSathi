export const steps = [
  ["Welcome to TeacherSathi", "TeacherSathi में आपका स्वागत है", "Pick a lesson and try the tools you’ll use in class. You can pause and return here anytime.", "अपना पाठ चुनें और कक्षा के उपकरण जानें। आप कभी भी रुककर यहीं से आगे बढ़ सकते हैं।"],
  ["What do you teach?", "आप क्या पढ़ाते हैं?", "Choose your starting class and subject. You can switch lessons anytime.", "अपनी कक्षा और विषय चुनें। आप बाद में भी पाठ बदल सकते हैं।"],
  ["Choose a chapter", "अध्याय चुनें", "Open the highlighted list below to change your chapter. Every resource on this page follows your choice.", "नीचे दिखाई गई सूची में अपना अध्याय चुनें। सभी सामग्री उसी अध्याय की होगी।"],
  ["Prepare your lesson", "पाठ तैयार करें", "Open the lesson plan, watch the video or download the PowerPoint. If a video fails, open the reading option on its page.", "पाठ योजना खोलें, वीडियो देखें या पावरपॉइंट डाउनलोड करें। वीडियो न चले तो उसी पेज पर पाठ पढ़ें।"],
  ["Check understanding", "समझ की जाँच करें", "Start a quiz for instant feedback. Open the worksheet to print a student copy or view its marking guide.", "तुरंत प्रतिक्रिया के लिए प्रश्नोत्तरी शुरू करें। कार्यपत्रक खोलकर छात्र प्रति छापें या अंक योजना देखें।"],
  ["Pair a smartboard", "स्मार्टबोर्ड जोड़ें", "Optional beta for Class 8 Science only. Open Pair board on the board, scan the QR code with your phone and confirm. Other lessons work without pairing.", "वैकल्पिक बीटा केवल कक्षा 8 विज्ञान के लिए है। बोर्ड पर ‘बोर्ड जोड़ें’ खोलें, फ़ोन से QR कोड स्कैन करें और पुष्टि करें। बाकी पाठ बिना जोड़े भी चलते हैं।"],
  ["Teach your first lesson", "पहली कक्षा शुरू करें", "Choose Start class below to present this chapter, or finish the tour and explore on your own.", "अध्याय दिखाने के लिए नीचे ‘कक्षा शुरू करें’ चुनें या परिचय समाप्त करके बाकी सामग्री देखें।"]
] as const;
export type Progress = {step:number; paused:boolean; path:string; completed:boolean}
export function restore(raw:string|null, paths:string[], fallback:string):Progress {
  const initial = {step:0, paused:false, path:fallback, completed:false}
  try {
    const p = JSON.parse(raw || "null")
    if (!p || !Number.isInteger(p.step) || p.step<0 || p.step>=steps.length) return initial
    return {step:p.step, paused:p.paused===true, completed:p.completed===true,
      path:paths.includes(p.path)?p.path:fallback}
  } catch { return initial }
}
