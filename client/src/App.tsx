import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Admin from "@/pages/Admin";
import Checkin from "@/pages/Checkin";
import Community from "@/pages/Community";
import ContentDetail from "@/pages/ContentDetail";
import Events from "@/pages/Events";
import Library from "@/pages/Library";
import LearningCenter from "@/pages/LearningCenter";
import Membership from "@/pages/Membership";
import NotFound from "@/pages/NotFound";
import QuestionDetail from "@/pages/QuestionDetail";
import Resources from "@/pages/Resources";
import TopicDetail from "@/pages/TopicDetail";
import Topics from "@/pages/Topics";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/membership"} component={Membership} />
      <Route path={"/learn"} component={LearningCenter} />
      <Route path={"/library"} component={Library} />
      <Route path={"/library/:id"} component={ContentDetail} />
      <Route path={"/topics"} component={Topics} />
      <Route path={"/topics/:id"} component={TopicDetail} />
      <Route path={"/community"} component={Community} />
      <Route path={"/community/:id"} component={QuestionDetail} />
      <Route path={"/checkin"} component={Checkin} />
      <Route path={"/events"} component={Events} />
      <Route path={"/resources"} component={Resources} />
      <Route path={"/admin"} component={Admin} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
