import React, { useState } from 'react';
import { Mic, MicOff, AlertTriangle, CheckCircle2, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

interface ComplaintFormProps {
  type: 'disaster' | 'public';
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export default function ComplaintForm({ type, onSubmit, onCancel }: ComplaintFormProps) {
  const [issue, setIssue] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [result, setResult] = useState("");
  const [location, setLocation] = useState<any>(null);
  const [allocation, setAllocation] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [factors, setFactors] = useState({
    heartRate: '',
    respiratoryRate: '',
    bloodPressure: '',
  });

  // 🎤 Speech to Text
  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech recognition not supported");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIssue(transcript);
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    setIsListening(true);
    recognition.start();
  };

  // 🧠 NLP
  const extractDataFromText = (text: string) => {
    let heart_rate = 80;
    let resp = 18;
    let bp = 110;

    text = text.toLowerCase();

    if (text.includes("unconscious")) resp = 35;
    if (text.includes("bleeding")) heart_rate = 130;
    if (text.includes("fast breathing") || text.includes("breathless")) resp = 32;

    return {
      heart_rate,
      respiratory_rate: resp,
      blood_pressure: bp
    };
  };

  // 📍 LOCATION FUNCTION
  const getLocation = () => {
    return new Promise<any>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude
          });
        },
        () => reject("Location error")
      );
    });
  };

  // 🤖 AI CALL
  const submitData = async () => {
  setIsSubmitting(true);

  let payload;
  let loc;

  try {
    loc = await getLocation();
  } catch {
    // 🔥 fallback if GPS fails
    loc = {
      lat: 13.05 + Math.random() * 0.02,
      lon: 80.25 + Math.random() * 0.02
    };
  }

  setLocation(loc);

  // 🔥 ALWAYS INCLUDE user_id
  if (factors.heartRate && factors.respiratoryRate && factors.bloodPressure) {
    payload = {
      user_id: "user1",   // ✅ VERY IMPORTANT
      heart_rate: Number(factors.heartRate),
      respiratory_rate: Number(factors.respiratoryRate),
      blood_pressure: Number(factors.bloodPressure),
      location: loc
    };
  } else {
    payload = {
      user_id: "user1",   // ✅ VERY IMPORTANT
      ...extractDataFromText(issue),
      location: loc
    };
  }

  try {
    const response = await fetch("http://127.0.0.1:5000/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    setResult(data.triage);
    setAllocation(data.allocation);

    console.log("🔮 Predicted:", data.predicted_location); // 🔥 DEBUG

    onSubmit({ 
      issue, 
      factors, 
      result: data.triage, 
      location: loc,
      allocation: data.allocation
    });

  } catch (error) {
    console.error("❌ Backend not running");
    alert("Backend not running! Using demo mode.");
  } finally {
    setIsSubmitting(false);
  }
};

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitData();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 max-w-3xl w-full mx-auto"
    >
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-900 mb-1">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${type === 'disaster' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
              <AlertTriangle className="w-6 h-6" />
            </div>
            {type === 'disaster' ? 'Disaster Help Request' : 'Public Announcement'}
          </h2>
          <p className="text-gray-500 text-sm ml-15">Fill out the form below to submit your emergency</p>
        </div>
        <button 
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600 transition-colors p-2"
        >
          <span className="text-2xl">×</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Describe Your Emergency <span className="text-red-500">*</span>
          </label>
          <textarea
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            placeholder="Please provide details about your situation, location, and what assistance you need..."
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all resize-none h-32 text-gray-900 placeholder-gray-400"
            required
          />
          <button 
            type="button" 
            onClick={toggleListening}
            className={`mt-3 flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${isListening ? 'bg-red-100 text-red-600 border-2 border-red-300' : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'}`}
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4 animate-pulse" />
                <span>Listening...</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>Use Voice Input</span>
              </>
            )}
          </button>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Vital Signs (Optional - helps with triage)</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Heart Rate (bpm)</label>
              <input
                type="number"
                placeholder="e.g., 80"
                value={factors.heartRate}
                onChange={(e) => setFactors({ ...factors, heartRate: e.target.value })}
                className="border border-gray-300 p-3 w-full rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Respiratory Rate</label>
              <input
                type="number"
                placeholder="e.g., 18"
                value={factors.respiratoryRate}
                onChange={(e) => setFactors({ ...factors, respiratoryRate: e.target.value })}
                className="border border-gray-300 p-3 w-full rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Blood Pressure</label>
              <input
                type="number"
                placeholder="e.g., 120"
                value={factors.bloodPressure}
                onChange={(e) => setFactors({ ...factors, bloodPressure: e.target.value })}
                className="border border-gray-300 p-3 w-full rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full bg-red-600 text-white p-4 rounded-xl font-semibold text-lg hover:bg-red-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processing Request...
            </>
          ) : (
            'Submit Emergency Request'
          )}
        </button>

        {/* Results */}
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-linear-to-br from-emerald-50 to-green-50 border-2 border-emerald-200 rounded-xl"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">AI Triage Result</p>
                <p className="text-lg font-bold text-emerald-900">{result}</p>
              </div>
            </div>
          </motion.div>
        )}

        {allocation && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-linear-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl"
          >
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-3">Recommended Hospital</p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-bold text-blue-900 mb-1">{allocation.hospital}</p>
                <p className="text-sm text-blue-700">Distance: {allocation.distance.toFixed(2)} km away</p>
              </div>
              <MapPin className="w-8 h-8 text-blue-600" />
            </div>
          </motion.div>
        )}

        {location && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-center"
          >
            <p className="text-xs text-gray-500">
              📍 Location: {location.lat.toFixed(4)}, {location.lon.toFixed(4)}
            </p>
          </motion.div>
        )}

      </form>
    </motion.div>
  );
}