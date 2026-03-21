import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Camera, ArrowLeft, Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageMeta from "@/components/PageMeta";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <PageMeta title="Page Not Found" />
      <div className="max-w-md w-full text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <Camera className="h-10 w-10 text-primary" />
        </div>
        <h1 className="font-display text-6xl font-bold text-foreground mb-2">404</h1>
        <h2 className="font-display text-xl font-semibold text-foreground mb-3">
          Page Not Found
        </h2>
        <p className="font-body text-muted-foreground mb-2">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <p className="font-body text-xs text-muted-foreground mb-8">
          Requested: <code className="bg-muted px-1.5 py-0.5 rounded text-xs">{location.pathname}</code>
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Button onClick={() => navigate(-1)} variant="outline" className="font-body border-border text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
          </Button>
          <Link to="/Home">
            <Button className="bg-gradient-warm font-body text-primary-foreground">
              <Home className="mr-2 h-4 w-4" /> Home
            </Button>
          </Link>
          <Link to="/browse">
            <Button variant="outline" className="font-body border-border text-foreground">
              <Search className="mr-2 h-4 w-4" /> Browse
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
