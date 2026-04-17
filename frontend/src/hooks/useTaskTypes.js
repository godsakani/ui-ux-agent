import { useState, useEffect } from "react";
import client from "@/api/client";

// Color mapping — maps backend color names to Tailwind classes
const COLOR_MAP = {
  yellow: {
    card: "bg-yellow-50 border-yellow-200 text-yellow-700",
    pill: "bg-yellow-100 text-yellow-700 border-yellow-300",
  },
  blue: {
    card: "bg-blue-50 border-blue-200 text-blue-700",
    pill: "bg-blue-100 text-blue-700 border-blue-300",
  },
  cyan: {
    card: "bg-cyan-50 border-cyan-200 text-cyan-700",
    pill: "bg-cyan-100 text-cyan-700 border-cyan-300",
  },
  red: {
    card: "bg-red-50 border-red-200 text-red-700",
    pill: "bg-red-100 text-red-700 border-red-300",
  },
  orange: {
    card: "bg-orange-50 border-orange-200 text-orange-700",
    pill: "bg-orange-100 text-orange-700 border-orange-300",
  },
  green: {
    card: "bg-green-50 border-green-200 text-green-700",
    pill: "bg-green-100 text-green-700 border-green-300",
  },
  purple: {
    card: "bg-purple-50 border-purple-200 text-purple-700",
    pill: "bg-purple-100 text-purple-700 border-purple-300",
  },
  pink: {
    card: "bg-pink-50 border-pink-200 text-pink-700",
    pill: "bg-pink-100 text-pink-700 border-pink-300",
  },
  teal: {
    card: "bg-teal-50 border-teal-200 text-teal-700",
    pill: "bg-teal-100 text-teal-700 border-teal-300",
  },
  gray: {
    card: "bg-gray-50 border-gray-200 text-gray-700",
    pill: "bg-gray-100 text-gray-700 border-gray-300",
  },
};

const DEFAULT_COLOR = {
  card: "bg-gray-50 border-gray-200 text-gray-700",
  pill: "bg-gray-100 text-gray-700 border-gray-300",
};

// Module-level cache so we only fetch once across all components
let cachedTaskTypes = null;
let fetchPromise = null;

function enrichTaskType(t) {
  const colors = COLOR_MAP[t.color] || DEFAULT_COLOR;
  return {
    ...t,
    cardColor: colors.card,
    pillColor: colors.pill,
  };
}

export function useTaskTypes() {
  const [taskTypes, setTaskTypes] = useState(cachedTaskTypes || []);
  const [loading, setLoading] = useState(!cachedTaskTypes);

  useEffect(() => {
    if (cachedTaskTypes) return;

    if (!fetchPromise) {
      fetchPromise = client
        .get("/chat/task-types")
        .then((res) => {
          const enriched = res.data.task_types.map(enrichTaskType);
          cachedTaskTypes = enriched;
          return enriched;
        })
        .catch(() => {
          fetchPromise = null;
          return [];
        });
    }

    fetchPromise.then((types) => {
      setTaskTypes(types);
      setLoading(false);
    });
  }, []);

  return { taskTypes, loading };
}
