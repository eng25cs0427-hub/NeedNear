
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import App from "./App.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import RequestHelp from "./pages/RequestHelp";
import CommunityRequests from "./pages/CommunityRequests";
import OfferResources from "./pages/OfferResources";
import CommunityOffers from "./pages/CommunityOffers";
import Chat from "./pages/Chat";
import Messages from "./pages/Messages";
import AIChat from "./pages/AIChat";
import EditProfile from "./pages/EditProfile";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/request-help" element={<RequestHelp />} />
        <Route
        path="/community-requests"
        element={<CommunityRequests />}
        />
        <Route
        path="/offer-resources"
        element={<OfferResources />}
        />
        <Route
        path="/community-offers"
        element={<CommunityOffers />}
        />
        <Route path="/chat/:receiverId" element={<Chat />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/edit-profile" element={<EditProfile />} />
        <Route path="/ai-chat" element={<AIChat />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
