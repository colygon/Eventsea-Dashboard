import { Calendar, Menu, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { user } = useAuth();

  return (
    <div className="relative z-10 flex-shrink-0 flex h-16 bg-white border-b border-gray-200 lg:hidden">
      <Button
        variant="ghost"
        className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none lg:hidden"
        onClick={onMenuClick}
        data-testid="button-toggle-menu"
      >
        <Menu className="w-5 h-5" />
      </Button>
      
      <div className="flex-1 px-4 flex justify-between items-center">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <Calendar className="w-4 h-4 text-white" />
          </div>
          <h1 className="ml-3 text-xl font-semibold text-gray-900">EventPilot</h1>
        </div>
        
        <Avatar className="w-8 h-8">
          <AvatarImage src={user?.profileImageUrl || ''} />
          <AvatarFallback>
            {user?.firstName?.[0] || user?.email?.[0] || 'U'}
          </AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
