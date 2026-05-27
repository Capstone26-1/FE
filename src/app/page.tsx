"use client";
import { useState } from "react";
import {
  IconHome,
  IconTrain,
  IconBell,
  IconStar,
  IconWifi,
  IconBattery2,
} from "@tabler/icons-react";
import type { ViewType, SearchResult, TrainRoute } from "@/lib/types";
import HomeView from "@/components/views/HomeView";
import ResultsView from "@/components/views/ResultsView";
import NotificationsView from "@/components/views/NotificationsView";
import FavoritesView from "@/components/views/FavoritesView";

const TAB_CONFIG = [
  { view: "home" as ViewType, Icon: IconHome, label: "홈123123" }, //여기 제거
  { view: "results" as ViewType, Icon: IconTrain, label: "막차 결과" },
  { view: "notifications" as ViewType, Icon: IconBell, label: "알림 설정" },
  { view: "favorites" as ViewType, Icon: IconStar, label: "즐겨찾기" },
];

export default function Page() {
  const [view, setView] = useState<ViewType>("home");
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<TrainRoute | null>(null);

  const navigate = (nextView: ViewType, result?: SearchResult) => {
    if (result !== undefined) setSearchResult(result);
    setView(nextView);
  };

  const selectRoute = (route: TrainRoute) => setSelectedRoute(route);

  const currentTime = new Date().toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return (
    <div className="phone-wrap">
      {/* Tab bar */}
      <div className="tab-bar">
        {TAB_CONFIG.map(({ view: v, Icon, label }) => (
          <button
            key={v}
            className={`tab-btn ${view === v ? "active" : ""}`}
            onClick={() => setView(v)}
          >
            <Icon size={12} />
            {label}
          </button>
        ))}
      </div>

      {/* Phone frame */}
      <div className="phone">
        {/* Status bar */}
        <div className="status-bar">
          <span>{currentTime}</span>
          <span style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <IconWifi size={13} />
            <IconBattery2 size={13} />
          </span>
        </div>

        {/* Page content */}
        {view === "home" && <HomeView onNavigate={navigate} />}
        {view === "results" && (
          <ResultsView
            result={searchResult}
            onNavigate={navigate}
            onSelectRoute={selectRoute}
          />
        )}
        {view === "notifications" && (
          <NotificationsView
            result={searchResult}
            selectedRoute={selectedRoute}
            onNavigate={navigate}
          />
        )}
        {view === "favorites" && <FavoritesView onNavigate={navigate} />}
      </div>
    </div>
  );
}
