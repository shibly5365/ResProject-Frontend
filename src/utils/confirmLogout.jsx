
import toast from "react-hot-toast";
import { LogOut, ShieldAlert, X } from "lucide-react";

export const confirmLogout = (onConfirm) => {
  toast.custom(
    (t) => (
      <div
        className={`w-[340px] max-w-[calc(100vw-32px)]
          bg-white dark:bg-gray-900
          border border-gray-200 dark:border-gray-700
          rounded-2xl shadow-2xl p-4
          transition-all duration-200
          ${t.visible ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-500/10
            flex items-center justify-center shrink-0">
            <ShieldAlert size={20} className="text-red-500" />
          </div>

          <div className="flex-1">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              Confirm Logout
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Are you sure you want to sign out of your DineFlow account?
            </p>
          </div>

          <button
            onClick={() => toast.dismiss(t.id)}
            className="text-gray-400 hover:text-gray-700 dark:hover:text-white"
          >
            <X size={17} />
          </button>
        </div>

        <div className="flex justify-end gap-2 mt-5">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-4 py-2 rounded-lg text-xs font-semibold
              bg-gray-100 dark:bg-gray-800
              text-gray-600 dark:text-gray-300"
          >
            Cancel
          </button>

          <button
            onClick={async () => {
              toast.dismiss(t.id);

              try {
                await onConfirm();
              } catch (error) {
                console.error("Logout failed:", error);
              }
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg
              bg-red-500 hover:bg-red-600 text-white text-xs font-bold"
          >
            <LogOut size={14} />
            Yes, Logout
          </button>
        </div>
      </div>
    ),
    {
      duration: Infinity,
      position: "top-right",
    }
  );
};
