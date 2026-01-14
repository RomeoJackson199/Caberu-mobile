import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/native/Button';
import { Input } from '@/components/native/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/native/Card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/native/Dialog';
import { Send, Settings, LogOut } from 'lucide-react-native';

export default function ChatScreen() {
  const { t } = useLanguage();
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    // Check auth state
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        setShowAuth(true);
      } else {
        // Add welcome message
        setMessages([
          {
            id: '1',
            role: 'assistant',
            content: session.user.user_metadata?.first_name
              ? t.detailedWelcomeMessageWithName(session.user.user_metadata.first_name)
              : t.detailedWelcomeMessage,
          },
        ]);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleAuth = async () => {
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        alert(t.accountCreatedSuccess);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        setShowAuth(false);
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setShowAuth(true);
    setMessages([]);
  };

  const handleSendMessage = () => {
    if (!message.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
    };

    // Add bot response (placeholder)
    const botMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: "I'm your AI dental assistant. How can I help you today? (Note: Full AI integration will be added in the next update)",
    };

    setMessages([...messages, userMessage, botMessage]);
    setMessage('');
  };

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <Text className="mb-8 text-center text-3xl font-bold text-foreground">
            {t.welcome}
          </Text>
          <Card className="w-full">
            <CardHeader>
              <CardTitle>{isSignUp ? t.createAccount : t.signIn}</CardTitle>
            </CardHeader>
            <CardContent>
              <View className="space-y-4">
                <Input
                  label={t.email}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder={t.enterEmail}
                />
                <Input
                  label={t.password}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  placeholder={t.enterPassword}
                />
                <Button onPress={handleAuth} className="mt-4">
                  {isSignUp ? t.createAccountButton : t.signInButton}
                </Button>
                <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
                  <Text className="mt-4 text-center text-sm text-muted-foreground">
                    {isSignUp ? t.signInOrCreate : 'Need an account? Sign up'}
                  </Text>
                </TouchableOpacity>
              </View>
            </CardContent>
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center justify-between border-b border-border bg-card px-4 py-3">
          <Text className="text-xl font-semibold text-foreground">{t.dentalAssistant}</Text>
          <TouchableOpacity onPress={handleSignOut}>
            <LogOut size={24} color="#64748b" />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <ScrollView className="flex-1 p-4">
          {messages.map((msg) => (
            <View
              key={msg.id}
              className={`mb-4 max-w-[80%] rounded-lg p-3 ${
                msg.role === 'user'
                  ? 'ml-auto bg-primary'
                  : 'mr-auto bg-muted'
              }`}
            >
              <Text
                className={`${
                  msg.role === 'user' ? 'text-primary-foreground' : 'text-foreground'
                }`}
              >
                {msg.content}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Input */}
        <View className="flex-row items-center gap-2 border-t border-border bg-card p-4">
          <Input
            value={message}
            onChangeText={setMessage}
            placeholder={t.typeMessage}
            className="flex-1"
          />
          <TouchableOpacity
            onPress={handleSendMessage}
            className="rounded-full bg-primary p-3"
          >
            <Send size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
