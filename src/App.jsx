import React, { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { GlobalStyles, theme } from "./design-system";
import { AuthProvider } from "./context/AuthContext";
import { ShelfProvider } from "./context/ShelfContext";
import { ClippingsProvider } from "./context/ClippingsContext";
import Home from "./pages/Home";
import Search from "./pages/Search";
const Shelf = lazy(() => import("./pages/Shelf"));
const Ask = lazy(() => import("./pages/Ask"));
const Import = lazy(() => import("./pages/Import"));
const Clippings = lazy(() => import("./pages/Clippings"));
const Save = lazy(() => import("./pages/Save"));
const DesignSystem = lazy(() => import("./pages/DesignSystem"));
const NotFound = lazy(() => import("./pages/NotFound"));

const App = () => (
  <ThemeProvider theme={theme}>
    <GlobalStyles />
    <AuthProvider>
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
                <Route path="/save" element={<Save />} />
                <Route path="/favourites" element={<Navigate to="/shelf" replace />} />
                <Route path="/design-system" element={<DesignSystem />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ClippingsProvider>
      </ShelfProvider>
    </AuthProvider>
  </ThemeProvider>
);

export default App;
