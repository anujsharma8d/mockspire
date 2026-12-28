import Settings from "./Settings";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Video,
  ChartNoAxesColumn,
  CircleHelp,
  LogOut,
  SettingsIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Logo from "./Logo"
import { useLayoutEffect, useState } from "react";

const STORAGE_KEY = "sidebarCollapsed";

const Sidebar = () => {
  const navigate = useNavigate();
  const [showPopUp, setShowPopUp] = useState(false)
  // Saved choice wins; otherwise start collapsed on tablet-sized screens.
  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? window.innerWidth < 1024 : saved === "true";
  });

  // Page layouts read this variable to offset their content.
  useLayoutEffect(() => {
    document.documentElement.style.setProperty("--sidebar-width", collapsed ? "5rem" : "16rem");
  }, [collapsed]);

  const toggleSidebar = () => {
    localStorage.setItem(STORAGE_KEY, String(!collapsed));
    setCollapsed(!collapsed);
  };

  const itemClass = `flex shrink-0 items-center rounded-lg py-3 transition-all duration-300 ${
    collapsed ? "gap-0 px-3.5" : "gap-3 px-4"
  }`;
  const linkClass = ({ isActive }) =>
    `${itemClass} font-semibold ${
      isActive
        ? "border-2 border-[#00714d] dark:border-emerald-400 text-[#00714d] dark:text-emerald-400"
        : `${collapsed ? "border-2 border-transparent " : ""}text-[#424846] dark:text-zinc-300 hover:bg-[#e5eeff] dark:hover:bg-zinc-700 hover:text-[#051916] dark:hover:text-zinc-100`
    }`;
  const labelClass = `overflow-hidden whitespace-nowrap transition-all duration-300 ${
    collapsed ? "max-w-0 opacity-0" : "max-w-40 opacity-100"
  }`;
  const tooltip = (label) => (collapsed ? label : undefined);

  return (
    <nav className={`hidden md:flex fixed left-0 top-0 z-50 h-screen w-(--sidebar-width) flex-col gap-2 overflow-x-hidden overflow-y-auto border-r border-[#c2c8c5] dark:border-zinc-600 bg-[#f8f9ff] dark:bg-zinc-900 py-12 transition-[width,padding] duration-300 motion-reduce:transition-none ${collapsed ? "px-3" : "px-6"}`}>

      <button
        type="button"
        onClick={toggleSidebar}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={`absolute top-2 flex h-8 w-8 items-center justify-center rounded-lg text-[#424846] dark:text-zinc-300 hover:bg-[#e5eeff] dark:hover:bg-zinc-700 ${collapsed ? "right-6" : "right-3"}`}
      >
        {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
      </button>

      {/* Logo */}
      <div className={`mb-8 flex flex-col items-center transition-all duration-300 ${collapsed ? "gap-0" : "gap-4"}`}>
        <div className={`flex shrink-0 transition-all duration-300 items-center justify-center overflow-hidden rounded-full border border-[#006c49] dark:border-emerald-400 bg-[#dce9ff] dark:bg-zinc-700 ${collapsed ? "h-11 w-11" : "h-16 w-16"}`}>
          <Logo className={collapsed ? "w-10" : "w-15"} />
        </div>

        <div className={`overflow-hidden whitespace-nowrap text-center transition-all duration-300 ${collapsed ? "max-h-0 w-0 opacity-0" : "max-h-20 w-52 opacity-100"}`}>
          <h1 className="text-2xl font-bold text-[#051916] dark:text-zinc-100">
            Mockspire
          </h1>

          <p className="text-sm text-[#424846] dark:text-zinc-300">
            AI Mock Interview Platform
          </p>
        </div>
      </div>

      {/* Start Practice */}
      <button
        onClick={() => navigate("/setup")}
        title={tooltip("Start Practice")}
        aria-label="Start Practice"
        className={`mb-6 flex w-full shrink-0 items-center justify-center rounded-lg bg-[#006c49] py-3 font-semibold text-white transition-all hover:opacity-90 active:scale-95 ${collapsed ? "gap-0" : "gap-2"}`}
      >
        <Play size={20} className="shrink-0" />
        <span className={labelClass}>Start Practice</span>
      </button>

      {/* Navigation */}
      <div className="flex flex-grow flex-col gap-2">

        <NavLink
          to="/dashboard"
          title={tooltip("Home")}
          aria-label="Home"
          className={linkClass}
        >
            {({isActive})=>
            <>
          <LayoutDashboard size={22} className="shrink-0" fill={isActive?"currentColor":"none"} />
          <span className={labelClass}>Home</span>
            </>
            }
        </NavLink>

        <NavLink
          to="/setup"
          title={tooltip("Interview")}
          aria-label="Interview"
          className={linkClass}
        >
            {({isActive})=>
            <>
          <Video size={22} className="shrink-0" fill={isActive?"currentColor":"none"} />
          <span className={labelClass}>Interview</span>
            </>
            }
        </NavLink>

        <NavLink
          to="/recentactivity"
          title={tooltip("Results")}
          aria-label="Results"
          className={linkClass}
        >
            {({isActive})=>
            <>
          <ChartNoAxesColumn size={22} className="shrink-0" fill={isActive?"currentColor":"none"} />
          <span className={labelClass}>Results</span>
            </>
            }
        </NavLink>

      </div>


      <div className="mt-auto flex flex-col gap-1 border-t border-[#c2c8c5] dark:border-zinc-600 pt-4">
          
        <button onClick={()=>setShowPopUp(true)} title={tooltip("Settings")} aria-label="Settings" className={`${itemClass} font-semibold text-[#424846] dark:text-zinc-300 hover:bg-[#e5eeff] dark:hover:bg-zinc-700 hover:text-[#051916] dark:hover:text-zinc-100`}>
            <SettingsIcon size={22} className="shrink-0" />
            <span className={labelClass}>Settings</span>
          </button>

        {
          showPopUp
          && 
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 ">
            <div className="max-w-[90vw] relative rounded-xl border border-[#c2c8c5] dark:border-zinc-600 bg-white dark:bg-zinc-800 p-8 shadow-sm">
            
            <Settings />
             <button
              onClick={() => setShowPopUp(false)}
              className="absolute -top-3 -right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white text-black shadow"
            >
              ✕
            </button>
            </div>
          </div>
        }

        <NavLink
          to="/faq"
          title={tooltip("FAQ's")}
          aria-label="FAQ's"
          className={linkClass}
        >
            {({isActive})=>
            <>
          <CircleHelp size={22} className="shrink-0" fill={isActive?"currentColor":"none"} />
          <span className={labelClass}>FAQ's</span>
            </>
            }
        </NavLink>

        <button title={tooltip("Logout")} aria-label="Logout" className={`${itemClass} text-[#424846] dark:text-zinc-300 hover:bg-[#eff4ff] dark:hover:bg-zinc-700`}
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/login");
            }}
        >
          <LogOut size={22} className="shrink-0" />
          <span className={labelClass}>Logout</span>
        </button>

      </div>
    </nav>
  );
};

export default Sidebar;