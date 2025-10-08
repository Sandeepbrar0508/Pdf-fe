"use client";
import React from 'react';
import { SideChatProvider } from '../context/SideChatContext';
import AppLayoutWithChat from './AppLayoutWithChat';
import ChatToggleButton from './ChatToggleButton';

interface MainAppLayoutProps {
  children: React.ReactNode;
}

const MainAppLayout: React.FC<MainAppLayoutProps> = ({ children }) => {
  return (
    <SideChatProvider>
      <AppLayoutWithChat>
        {children}
        {/* Floating chat toggle button */}
        <ChatToggleButton />
      </AppLayoutWithChat>
    </SideChatProvider>
  );
};

export default MainAppLayout;
