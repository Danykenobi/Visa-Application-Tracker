import {
    LuHouse,
    LuLogOut,
    LuSettings,
    LuChartLine,
} from "react-icons/lu";

export const ADMIN_SIDE_MENU_DATA = [
    {
        id: "01",
        label: "AdminMain",
        icon: LuHouse,
        path: "/adminMain",
    },
    {
        id: "03",
        label: "VisaAnalytics",
        icon: LuChartLine,
        path: "/adminAnalytics",
    },
    {
        id: "02",
        label: "AdminSettings",
        icon: LuSettings,
        path: "/adminSettings",
    },
    {
        id: "05",
        label: "Logout",
        icon: LuLogOut,
        path: "/login",
    },
];