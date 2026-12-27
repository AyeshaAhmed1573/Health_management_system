import { ChatCenter } from "@/components/chat/ChatCenter";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/authContext";
import { useEffect } from "react";

export default function ChatCenterPage() {
  const [, navigate] = useLocation();
  const { isAuthenticated, user } = useAuth();

  console.log('ChatCenterPage - isAuthenticated:', isAuthenticated);
  console.log('ChatCenterPage - user:', user);

  useEffect(() => {
    if (!isAuthenticated) {
      console.log('Not authenticated, redirecting to patient-login');
      navigate("/patient-login");
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    console.log('Returning null due to not authenticated');
    return null;
  }

  const handleNavigate = (screen, data) => {
    if (screen === "ai-chat") {
      navigate("/ai-chat", { state: { initialPrompt: data } });
    } else if (screen === "doctor-chat" && data) {
      navigate("/doctor-chat", { state: { doctor: data } });
    } else if (screen === "doctors") {
      navigate("/doctors");
    } else if (screen === "symptoms") {
      navigate("/symptoms");
    } else if (screen === "firstaid") {
      navigate("/firstaid");
    } else if (screen === "bmi") {
      navigate("/bmi");
    } else if (screen === "bp") {
      navigate("/blood-pressure");
    } else if (screen === "sugar") {
      navigate("/blood-sugar");
    } else if (screen === "report") {
      navigate("/report");
    }
  };

  const userId = user?._id || user?.id;
  console.log('ChatCenterPage - user object:', user);
  console.log('ChatCenterPage - userId:', userId);

  return <ChatCenter onNavigate={handleNavigate} userId={userId} />;
}
