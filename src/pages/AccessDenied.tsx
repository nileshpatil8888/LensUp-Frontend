import { Link } from "react-router-dom";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * 403 Access Denied page.
 * Shown when a user attempts to access a resource they don't have permission for.
 */
const AccessDenied = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 dark:bg-orange-900/20">
          <ShieldX className="h-10 w-10 text-orange-500" />
        </div>
        <h1 className="font-display text-5xl font-bold text-foreground mb-2">403</h1>
        <h2 className="font-display text-xl font-semibold text-foreground mb-3">
          Access Denied
        </h2>
        <p className="font-body text-muted-foreground mb-8">
          You don't have permission to access this page. 
          This might be because your account role doesn't allow access to this resource.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/Home">
            <Button className="bg-gradient-warm font-body text-primary-foreground">
              Go to Home
            </Button>
          </Link>
          <Link to="/signin">
            <Button variant="outline" className="font-body border-border text-foreground">
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AccessDenied;
