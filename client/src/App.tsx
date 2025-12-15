import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import PhotoBookEditor from "@/components/PhotoBookEditor";
import PreviewPage from "@/pages/preview";
import { EditorProvider } from "@/lib/editorContext";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={PhotoBookEditor} />
      <Route path="/preview" component={PreviewPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <EditorProvider>
          <Router />
        </EditorProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
