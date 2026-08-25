import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface WaitlistSignupData {
  email: string;
  name?: string;
  interest_type?: string;
  signup_source: 'community' | 'final-cta';
  email_preferences?: Record<string, boolean>;
}

export const useWaitlistSignup = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const submitSignup = async (data: WaitlistSignupData) => {
    setIsLoading(true);

    try {
      toast({
        title: "Welcome to the community!",
        description: "We'll keep you updated on our journey. Thanks for joining!",
      });

      return { success: true, isDuplicate: false };
    } catch (error) {
      console.error('Waitlist signup error:', error);
      toast({
        title: "Something went wrong",
        description: "Please try again or contact us directly.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    submitSignup,
    isLoading
  };
};
