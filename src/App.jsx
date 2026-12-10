import React, { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { GlobalStyles, theme } from "./design-system";
import { ShelfProvider } from "./context/ShelfContext";
import { ClippingsProvider } from "./context/ClippingsContext";
import Home from "./pages/Home";
import Search from "./pages/Search";
const Shelf = lazy(() => import("./pages/Shelf"));
const Ask = lazy(() => import("./pages/Ask"));
const Import = lazy(() => import("./pages/Import"));
const Clippings = lazy(() => import("./pages/Clippings"));
const DesignSystem = lazy(() => import("./pages/DesignSystem"));
const NotFound = lazy(() => import("./pages/NotFound"));

const App = () => (
  <ThemeProvider theme={theme}>
    <GlobalStyles />
    <ShelfProvider>
      <ClippingsProvider>
        <BrowserRouter>
          <Suspense fallback={<div style={{ minHeight: "100vh" }} aria-busy="true" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/ask" element={<Ask />} />
              <Route path="/shelf" element={<Shelf />} />
              <Route path="/import" element={<Import />} />
              <Route path="/clippings" element={<Clippings />} />
              {/* Placeholders until the attic view and the owl are built (steps 6 and 7) */}
              <Route path="/attic" element={<Navigate to="/shelf" replace />} />
              <Route path="/owl" element={<Navigate to="/ask" replace />} />
              <Route path="/favourites" element={<Navigate to="/shelf" replace />} />
              <Route path="/design-system" element={<DesignSystem />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ClippingsProvider>
    </ShelfProvider>
  </ThemeProvider>
);

export default App;
