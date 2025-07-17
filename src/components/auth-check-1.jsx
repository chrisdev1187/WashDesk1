"use client";
import React from "react";



export default function Index() {
  return (function MainComponent({ children }) {
  return (
    <div className="auth-check-wrapper">
      {children}
    </div>
  );
}

function StoryComponent() {
  return (
    <div className="story-container p-4">
      <h2 className="text-xl font-bold mb-4">AuthCheck Component (No Authentication Required)</h2>
      
      <div className="mb-6 p-4 border border-gray-200 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">Basic Usage</h3>
        <MainComponent>
          <div className="p-4 bg-blue-50 rounded">
            <p>This content is always visible without authentication checks</p>
          </div>
        </MainComponent>
      </div>
      
      <div className="mb-6 p-4 border border-gray-200 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">With Multiple Children</h3>
        <MainComponent>
          <div className="p-4 bg-green-50 rounded mb-2">
            <h4 className="font-medium">First Child Component</h4>
            <p>This component is rendered without authentication</p>
          </div>
          <div className="p-4 bg-purple-50 rounded">
            <h4 className="font-medium">Second Child Component</h4>
            <p>This component is also rendered without authentication</p>
          </div>
        </MainComponent>
      </div>
      
      <div className="p-4 border border-gray-200 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">With Form Content</h3>
        <MainComponent>
          <div className="p-4 bg-yellow-50 rounded">
            <h4 className="font-medium mb-2">Form Example</h4>
            <form>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input type="text" name="username" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input type="password" name="password" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md">Submit</button>
            </form>
          </div>
        </MainComponent>
      </div>
    </div>
  );
});
}