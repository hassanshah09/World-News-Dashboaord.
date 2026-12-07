import React, { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LoginForm } from "./components/auth/LoginForm";
import { SignUpForm } from "./components/auth/SignUpForm";
import { ForgotPasswordForm } from "./components/auth/ForgotPasswordForm";
import { Navbar } from "./components/dashboard/Navbar";
import { FilterBar } from "./components/dashboard/FilterBar";
import { NewsCard } from "./components/dashboard/NewsCard";
import { NewsSkeleton } from "./components/dashboard/NewsSkeleton";
import { SearchModal } from "./components/dashboard/SearchModal";
import { SavedArticles } from "./components/dashboard/SavedArticles";
import { ArticleDetail } from "./components/dashboard/ArticleDetail";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import type { NewsArticle, NewsFilters } from "./types";
import { projectId, publicAnonKey } from "./utils/supabase/config";

function AuthScreen() {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <AnimatePresence mode="wait">
        {mode === "login" && (
          <LoginForm
            key="login"
            onToggleMode={() => setMode("signup")}
            onForgotPassword={() => setMode("forgot")}
          />
        )}
        {mode === "signup" && (
          <SignUpForm key="signup" onToggleMode={() => setMode("login")} />
        )}
        {mode === "forgot" && (
          <ForgotPasswordForm key="forgot" onBack={() => setMode("login")} />
        )}
      </AnimatePresence>
    </div>
  );
}

function Dashboard() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [isCached, setIsCached] = useState(false);
  const [filters, setFilters] = useState<NewsFilters>({
    category: "All",
    searchQuery: "",
    dateFilter: "all",
  });
  const [showSearch, setShowSearch] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  useEffect(() => {
    void fetchNews();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [articles, filters]);

  const fetchNews = async (forceRefresh = false): Promise<boolean> => {
    try {
      setError("");
      const endpoint = `https://${projectId}.supabase.co/functions/v1/make-server-e3bffcda/news/latest${forceRefresh ? "?force=true" : ""}`;
      const response = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${publicAnonKey}` },
      });

      if (!response.ok) {
        throw new Error(`News request failed (${response.status})`);
      }

      const data: unknown = await response.json();
      if (
        typeof data !== "object" ||
        data === null ||
        !("articles" in data) ||
        !Array.isArray(data.articles)
      ) {
        throw new Error("The news service returned an unexpected response.");
      }

      setArticles(data.articles as NewsArticle[]);
      setIsCached(
        "cached" in data && Boolean(data.cached) && !forceRefresh,
      );
      return true;
    } catch (err) {
      console.error("Error fetching news:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load news. Please try again.",
      );
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const updated = await fetchNews(true);
      if (updated) {
        toast.success("News updated successfully.");
      } else {
        toast.error("News could not be refreshed. Please try again.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const applyFilters = () => {
    let result = [...articles];

    if (filters.category !== "All") {
      result = result.filter(article => article.category === filters.category);
    }

    if (filters.dateFilter !== "all") {
      const now = new Date();
      result = result.filter(article => {
        const publishedAt = new Date(article.timestamp);
        const ageInHours = (now.getTime() - publishedAt.getTime()) / 3600000;

        if (!Number.isFinite(ageInHours) || ageInHours < 0) {
          return false;
        }

        if (filters.dateFilter === "today") {
          return publishedAt.toDateString() === now.toDateString();
        }
        if (filters.dateFilter === "24h") {
          return ageInHours < 24;
        }
        return ageInHours < 168;
      });
    }

    const query = filters.searchQuery.trim().toLocaleLowerCase();
    if (query) {
      result = result.filter(article =>
        [article.title, article.summary]
          .filter(Boolean)
          .some(value => value.toLocaleLowerCase().includes(query)),
      );
    }

    setFilteredArticles(result);
  };

  if (selectedArticle) {
    return (
      <ArticleDetail
        article={selectedArticle}
        onBack={() => setSelectedArticle(null)}
      />
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar
        onSearch={() => setShowSearch(true)}
        onShowSaved={() => setShowSaved(true)}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        isCached={isCached}
      />

      <main className="mx-auto max-w-7xl px-4 py-8">
        <FilterBar filters={filters} onFiltersChange={setFilters} />
        {error && (
          <p role="alert" className="my-6 text-red-600">
            {error}
          </p>
        )}

        {loading ? (
          <NewsSkeleton />
        ) : (
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map(article => (
              <NewsCard
                key={article.id}
                article={article}
                onClick={() => setSelectedArticle(article)}
              />
            ))}
          </section>
        )}

        {!loading && !error && filteredArticles.length === 0 && (
          <p className="py-12 text-center">
            No articles match these filters.
          </p>
        )}
      </main>

      {showSearch && (
        <SearchModal
          onClose={() => setShowSearch(false)}
          onSelectArticle={setSelectedArticle}
        />
      )}
      {showSaved && (
        <SavedArticles
          onClose={() => setShowSaved(false)}
          onSelectArticle={setSelectedArticle}
        />
      )}
      <Toaster />
    </div>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        Loading...
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthScreen />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
