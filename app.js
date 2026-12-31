import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

/*
  Supabase Dashboard -> Project Settings -> API:
  Replace both placeholder values below. These are public browser credentials;
  NEVER put a service_role key in this file.
*/
const SUPABASE_URL = "https://etaindcvhhgvrmothfrn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_inU3yLP9j2K-yrGlvR8PUg_dCBbhFB7";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = (id) => document.getElementById(id);
const loginPanel = $("loginPanel");
const attendancePanel = $("attendancePanel");
let stream = null;
let selfieBlob = null;

function say(message, isError=false) {
  $("message").textContent = message;
  $("message").style.color = isError ? "#b91c1c" : "#166534";
}
function setSignedIn(user) {
  loginPanel.classList.toggle("hidden", !!user);
  attendancePanel.classList.toggle("hidden", !user);
  $("userInfo").textContent = user ? user.email : "";
  if (!user) stopCamera();
}
function stopCamera() {
  if (stream) stream.getTracks().forEach(track => track.stop());
  stream = null;
  $("video").srcObject = null;
}
async function refreshSession() {
  const { data: { session } } = await supabase.auth.getSession();
  setSignedIn(session?.user ?? null);
}
$("loginBtn").addEventListener("click", async () => {
  const email = $("email").value.trim();
  const password = $("password").value;
  if (!email || !password) return say("Email और password भरें।", true);
  say("Login हो रहा है...");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return say(error.message, true);
  await refreshSession();
  say("Login सफल।");
});
$("logoutBtn").addEventListener("click", async () => {
  await supabase.auth.signOut();
  selfieBlob = null;
  $("preview").classList.add("hidden");
  $("video").classList.remove("hidden");
  $("captureBtn").disabled = true;
  $("checkInBtn").disabled = true;
  $("checkOutBtn").disabled = true;
  setSignedIn(null);
  say("Logout हो गया।");
});
$("startCameraBtn").addEventListener("click", async () => {
  try {
    stopCamera();
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    $("video").srcObject = stream;
    $("video").classList.remove("hidden");
    $("preview").classList.add("hidden");
    $("captureBtn").disabled = false;
    say("Camera चालू है।");
  } catch (e) {
    say("Camera नहीं खुला: " + e.message + "। HTTPS और camera permission जाँचें।", true);
  }
});
$("captureBtn").addEventListener("click", () => {
  const video = $("video");
  if (!video.videoWidth) return say("पहले camera चालू होने दें।", true);
  const canvas = $("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  canvas.toBlob(blob => {
    if (!blob) return say("Selfie capture नहीं हो सकी।", true);
    selfieBlob = blob;
    $("preview").src = URL.createObjectURL(blob);
    $("preview").classList.remove("hidden");
    video.classList.add("hidden");
    $("selfieStatus").textContent = "Selfie capture हो गई है।";
    $("checkInBtn").disabled = false;
    $("checkOutBtn").disabled = false;
    $("retakeBtn").disabled = false;
    say("अब Check In या Check Out दबाएँ।");
  }, "image/jpeg", 0.85);
});
$("retakeBtn").addEventListener("click", () => {
  selfieBlob = null;
  $("preview").classList.add("hidden");
  $("video").classList.remove("hidden");
  $("selfieStatus").textContent = "नई selfie capture करें।";
  $("checkInBtn").disabled = true;
  $("checkOutBtn").disabled = true;
});
async function submitAttendance(type) {
  if (!selfieBlob) return say("पहले selfie capture करें।", true);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return say("कृपया फिर से login करें।", true);
  const name = $("employeeName").value.trim();
  if (!name) return say("Employee name भरें।", true);

  if (!navigator.geolocation) return say("इस browser में GPS उपलब्ध नहीं है।", true);
  say("GPS location प्राप्त हो रही है...");
  navigator.geolocation.getCurrentPosition(async position => {
    try {
      const recordId = crypto.randomUUID();
      const filePath = `${user.id}/${recordId}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from("attendance-selfies")
        .upload(filePath, selfieBlob, { contentType: "image/jpeg", upsert: false });
      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase.from("attendance").insert({
        id: recordId,
        employee_uid: user.id,
        employee_email: user.email,
        employee_name: name,
        attendance_type: type,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        selfie_path: filePath
      });
      if (insertError) {
        await supabase.storage.from("attendance-selfies").remove([filePath]);
        throw insertError;
      }
      $("gpsStatus").textContent = `GPS: ${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)} (±${Math.round(position.coords.accuracy)}m)`;
      say(`${type === "check_in" ? "Check-In" : "Check-Out"} सफलतापूर्वक सेव हो गया।`);
      selfieBlob = null;
      $("checkInBtn").disabled = true;
      $("checkOutBtn").disabled = true;
      $("retakeBtn").disabled = true;
      $("selfieStatus").textContent = "Attendance selfie सेव हो गई।";
    } catch (e) {
      say("Attendance सेव नहीं हुई: " + e.message, true);
    }
  }, error => say("GPS नहीं मिला: " + error.message + "। Location permission और GPS चालू करें।", true),
  { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
}
$("checkInBtn").addEventListener("click", () => submitAttendance("check_in"));
$("checkOutBtn").addEventListener("click", () => submitAttendance("check_out"));
supabase.auth.onAuthStateChange((_event, session) => setSignedIn(session?.user ?? null));
refreshSession();
