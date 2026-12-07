import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { GlobalStyles, theme } from "./design-system";
import { FavouritesProvider } from "./context/FavouritesContext";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Favourites from "./pages/Favourites";
import DesignSystem from "./pages/DesignSystem";
import NotFound from "./pages/NotFound";

const App = () => (
  <ThemeProvider theme={theme}>
    <GlobalStyles />
    <FavouritesProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/favourites" element={<Favourites />} />
          <Route path="/design-system" element={<DesignSystem />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </FavouritesProvider>
  </ThemeProvider>
);

export default App;
