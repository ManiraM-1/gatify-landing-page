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
      const subject = encodeURIComponent('Gatify waitlist signup');
      const bodyLines = [
        `Name: ${data.name || '-'}`,
        `Email: ${data.email}`,
        `Interest: ${data.interest_type || '-'}`,
        `Source: ${data.signup_source}`,
      ];
      const body = encodeURIComponent(bodyLines.join('\n'));
      window.location.href = `mailto:hello@gatify.in?subject=${subject}&body=${body}`;

      toast({
        title: "Almost there!",
        description: "We've opened your email client so you can send us your details.",
      });

      return { success: true, isDuplicate: false };
    } catch (error) {
      console.error('Waitlist signup error:', error);
      toast({
        title: "Something went wrong",
        description: "Please email us directly at hello@gatify.in.",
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
