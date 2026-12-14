"use client";

import { WorkspaceHeading } from "../activity/WorkspaceHeading";
import React, { useState } from "react";
import WhiteboardCanvas from "@/components/whiteboard/WhiteboardCanvas";
import {
  BookOpen,
  ChevronRight,
  ChevronLeft,
  Info,
  Layers,
  Ruler,
  Compass
} from "lucide-react";

export default function InteractiveWhiteboardPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"cheatsheet" | "lessons" | "formulas">("cheatsheet");

  return (
    <div className="space-y-4 flex flex-col h-full min-h-[32rem]">
      <WorkspaceHeading
        title={["Whiteboard", "श्वेतपट"]}
        description={["Use the toolkit for lesson ideas, formulas and keyboard shortcuts.", "पाठ के सुझाव, सूत्र और कीबोर्ड शॉर्टकट टूलकिट में देखें।"]}
      >
        {/* Toggle Toolkit Button */}
        <button
          aria-expanded={isSidebarOpen} aria-controls="board-toolkit" onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm border ${
            isSidebarOpen
              ? "bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
              : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{isSidebarOpen ? "Close Toolkit" : "Teacher's Toolkit"}</span>
          {isSidebarOpen ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>
      </WorkspaceHeading>

      {/* Main Board Workspace Area */}
      <div className="flex-1 flex gap-4 overflow-hidden min-h-0 relative">
        {/* The Digital Canvas (Main Column) */}
        <div className="flex-1 bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden flex flex-col relative">
          <WhiteboardCanvas />
        </div>

        {/* Collapsible Teacher's Toolkit Panel (Right Column) */}
        <div
          id="board-toolkit"
          hidden={!isSidebarOpen}
          className={`absolute lg:relative right-0 top-0 bottom-0 z-30 lg:z-auto bg-white border border-gray-200 shadow-xl lg:shadow-none rounded-2xl w-80 max-w-full flex-col overflow-hidden transition-all duration-300 transform ${
            isSidebarOpen
              ? "flex translate-x-0 opacity-100"
              : "hidden"
          }`}
        >
          {/* Toolkit Header */}
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
              <Compass className="w-4.5 h-4.5 text-green-600" />
              {"Teacher's Toolkit"}
            </h3>
            <button
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Close toolkit" className="lg:hidden p-2 text-gray-600 hover:text-gray-600 rounded-lg hover:bg-gray-150 transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-200 text-xs font-semibold bg-gray-50/50">
            <button
              onClick={() => setActiveTab("cheatsheet")}
              className={`flex-1 py-3 text-center border-b-2 transition-all ${
                activeTab === "cheatsheet"
                  ? "border-green-600 text-green-600 bg-white"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              Shortcuts
            </button>
            <button
              onClick={() => setActiveTab("lessons")}
              className={`flex-1 py-3 text-center border-b-2 transition-all ${
                activeTab === "lessons"
                  ? "border-green-600 text-green-600 bg-white"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              Lesson Ideas
            </button>
            <button
              onClick={() => setActiveTab("formulas")}
              className={`flex-1 py-3 text-center border-b-2 transition-all ${
                activeTab === "formulas"
                  ? "border-green-600 text-green-600 bg-white"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              Formulas
            </button>
          </div>

          {/* Tab Contents */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeTab === "cheatsheet" && (
              <div className="space-y-3.5">
                <h4 className="text-sm font-semibold text-green-700 uppercase tracking-wide">
                  Canvas Navigation Shortcuts
                </h4>
                <ul className="space-y-2.5 text-xs text-gray-600">
                  <li className="flex justify-between items-center py-1 border-b border-gray-100">
                    <span>Draw / Sketch</span>
                    <span className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono border font-bold">Pointer / Touch</span>
                  </li>
                  <li className="flex justify-between items-center py-1 border-b border-gray-100">
                    <span>Zoom In/Out</span>
                    <span className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono border font-bold">Scroll / Pinch</span>
                  </li>
                  <li className="flex justify-between items-center py-1 border-b border-gray-100">
                    <span>Pan Canvas</span>
                    <span className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono border font-bold">Hold Space + Drag</span>
                  </li>
                  <li className="flex justify-between items-center py-1 border-b border-gray-100">
                    <span>Edit Text box</span>
                    <span className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono border font-bold">Double Click text</span>
                  </li>
                  <li className="flex justify-between items-center py-1 border-b border-gray-100">
                    <span>Delete Selected</span>
                    <span className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono border font-bold">Backspace / Del</span>
                  </li>
                  <li className="flex justify-between items-center py-1 border-b border-gray-100">
                    <span>Undo</span>
                    <span className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono border font-bold">Ctrl/Cmd + Z</span>
                  </li>
                  <li className="flex justify-between items-center py-1 border-b border-gray-100">
                    <span>Redo</span>
                    <span className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono border font-bold">Ctrl/Cmd + Y</span>
                  </li>
                </ul>

                <div className="bg-green-50/75 border border-green-100 p-3 rounded-xl flex gap-2 mt-4">
                  <Info className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs leading-relaxed text-green-800">
                    <strong>Touchscreen tip:</strong> Teachers using tablets can pinch to zoom and drag with two fingers to navigate elements easily!
                  </p>
                </div>
              </div>
            )}

            {activeTab === "lessons" && (
              <div className="space-y-4 text-xs">
                {/* Visual Geometry */}
                <div className="bg-gray-50 border p-3 rounded-xl">
                  <h4 className="font-bold text-gray-800 mb-1 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-emerald-600" />
                    Geometry Construction
                  </h4>
                  <p className="text-gray-500 mb-2 leading-relaxed text-xs">
                    Build circles, tangents, and polygons to visually demonstrate theorems.
                  </p>
                  <div className="bg-white p-2 rounded border border-gray-100 text-xs text-gray-600">
                    <span className="font-semibold text-gray-800">Visual Hint:</span> Use <strong>Crimson Red</strong> for highlight lines/arcs, and <strong>Charcoal</strong> for original shapes.
                  </div>
                </div>

                {/* Graphing Math */}
                <div className="bg-gray-50 border p-3 rounded-xl">
                  <h4 className="font-bold text-gray-800 mb-1 flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-blue-600" />
                    Coordinate Graphs
                  </h4>
                  <p className="text-gray-500 mb-2 leading-relaxed text-xs">
                    Draw straight x and y axes with the Ruler tool, then use the Pen to sketch parabolas or linear equations.
                  </p>
                  <div className="bg-white p-2 rounded border border-gray-100 text-xs text-gray-600">
                    Toggle <strong>Infinity Mode</strong> grid for perfectly spaced coordinate points!
                  </div>
                </div>

                {/* Biology Labels */}
                <div className="bg-gray-50 border p-3 rounded-xl">
                  <h4 className="font-bold text-gray-800 mb-1 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                    Labeled Diagrams
                  </h4>
                  <p className="text-gray-500 mb-2 leading-relaxed text-xs">
                    Upload a base diagram image (like a plant cell), then use the Text tool to type label overlays dynamically in class.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "formulas" && (
              <div className="space-y-3.5">
                <h4 className="text-sm font-semibold text-green-700 uppercase tracking-wide">
                  Quick Mathematical Formulas
                </h4>
                
                <div className="space-y-3">
                  <div className="border-b pb-2">
                    <span className="text-sm font-semibold text-gray-600 uppercase">Circle</span>
                    <div className="flex justify-between text-xs font-semibold text-gray-700 mt-0.5">
                      <span>Area: \(A = \pi r^2\)</span>
                      <span>Circumference: \(C = 2\pi r\)</span>
                    </div>
                  </div>

                  <div className="border-b pb-2">
                    <span className="text-sm font-semibold text-gray-600 uppercase">Rectangle</span>
                    <div className="flex justify-between text-xs font-semibold text-gray-700 mt-0.5">
                      <span>Area: \(A = l \times w\)</span>
                      <span>Perimeter: \(P = 2(l + w)\)</span>
                    </div>
                  </div>

                  <div className="border-b pb-2">
                    <span className="text-sm font-semibold text-gray-600 uppercase">Triangle</span>
                    <div className="flex justify-between text-xs font-semibold text-gray-700 mt-0.5">
                      <span>Area: \(A = \frac{1}{2} b h\)</span>
                      <span>Pythagoras: \(a^2 + b^2 = c^2\)</span>
                    </div>
                  </div>

                  <div className="border-b pb-2">
                    <span className="text-sm font-semibold text-gray-600 uppercase">Sphere</span>
                    <div className="flex justify-between text-xs font-semibold text-gray-700 mt-0.5">
                      <span>Volume: \(V = \frac{4}{3} \pi r^3\)</span>
                      <span>Surf. Area: \(S = 4\pi r^2\)</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-gray-600 text-center italic mt-4">
                  Formulas render dynamically for reference during construction lessons.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
