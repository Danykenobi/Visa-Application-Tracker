import {
    LuHouse,
    LuLogOut,
    LuInfo,
    LuView,
} from "react-icons/lu";

import {
    BsPassport,
} from "react-icons/bs";

export const SIDE_MENU_DATA = [
    {
        id: "01",
        label: "Home",
        icon: LuHouse,
        path: "/home",
    },
    {
        id: "02",
        label: "Visa Info",
        icon: LuInfo,
        path: "/visaInfo",
    },
    {
        id: "03",
        label: "Visa Request",
        icon: BsPassport,
        path: "/visaRequest",
    },
    {
        id: "04",
        label: "View Request",
        icon: LuView,
        path: "/viewVisaRequest",
    },
    {
        id: "05",
        label: "Logout",
        icon: LuLogOut,
        path: "/login",
    },
];