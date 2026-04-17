import { useNavigate } from "react-router-dom";
import { useChatStore } from "@/stores/chatStore";
import { useTaskTypes } from "@/hooks/useTaskTypes";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { clearCurrentChat } = useChatStore();
  const { taskTypes, loading } = useTaskTypes();

  const handleSelectTask = (taskType) => {
    clearCurrentChat();
    navigate(`/chat?task=${taskType}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        Loading...
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 scrollbar-thin">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            What would you like to design?
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Select a task type to get started, or start a general chat.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {taskTypes.map((card) => (
            <button
              key={card.type}
              onClick={() => handleSelectTask(card.type)}
              className={`text-left rounded-xl border p-5 transition-all hover:shadow-md hover:-translate-y-0.5 ${card.cardColor}`}
            >
              <h3 className="font-semibold text-sm">{card.label}</h3>
              <p className="mt-1.5 text-xs opacity-80 leading-relaxed">
                {card.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
