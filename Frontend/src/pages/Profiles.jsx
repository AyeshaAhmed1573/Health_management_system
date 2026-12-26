import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/ui/PageHeader";
import { Users, Plus, UserCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfiles } from "@/hooks/use-profiles";
import { useAuth } from "@/hooks/use-auth";
import AddFamilyMemberModal from "@/components/profiles/AddFamilyMemberModal";
import { format } from "date-fns";

export default function Profiles() {
  const { data, isLoading } = useProfiles();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const handleCreated = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
    queryClient.invalidateQueries({ queryKey: ["/api/profiles"] });
  };

  return (
    <div>
      <PageHeader
        title="Family Profiles"
        description="Manage health records for yourself and your dependents."
        icon={Users}
      />

      <AddFamilyMemberModal
        isOpen={open}
        onClose={() => setOpen(false)}
        userId={user?.id || user?._id}
        onCreated={handleCreated}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-display font-semibold">Active Profiles</h2>

          <Button onClick={() => setOpen(true)} className="btn-primary-gradient rounded-xl">
            <Plus className="w-5 h-5 mr-1" /> Add Profile
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : data && data.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((profile) => (
              <div key={profile.id} className="medical-card p-6 flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-4 border-4 border-card shadow-sm">
                  <UserCircle className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold font-display mb-1">{profile.name}</h3>
                <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full uppercase tracking-wider mb-4">
                  {profile.relationship}
                </span>

                <div className="text-sm text-muted-foreground mt-auto pt-4 w-full border-t border-border/50">
                  Added: {profile.createdAt ? format(new Date(profile.createdAt), "MMM d, yyyy") : "Unknown"}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-card border border-dashed border-border p-12 rounded-3xl text-center">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-2">No profiles found</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              You haven't added any family profiles yet. Create your first profile to start managing health records.
            </p>
            <Button onClick={() => setOpen(true)} className="btn-primary-gradient rounded-xl">
              Create First Profile
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
