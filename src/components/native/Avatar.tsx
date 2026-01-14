import React from 'react';
import { View, Image, Text } from 'react-native';
import { cn } from '@/lib/utils';

interface AvatarProps {
  children: React.ReactNode;
  className?: string;
}

export function Avatar({ children, className }: AvatarProps) {
  return (
    <View className={cn('relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full', className)}>
      {children}
    </View>
  );
}

interface AvatarImageProps {
  source: { uri: string } | number;
  alt?: string;
  className?: string;
}

export function AvatarImage({ source, alt, className }: AvatarImageProps) {
  return <Image source={source} className={cn('h-full w-full', className)} resizeMode="cover" />;
}

interface AvatarFallbackProps {
  children: React.ReactNode;
  className?: string;
}

export function AvatarFallback({ children, className }: AvatarFallbackProps) {
  return (
    <View className={cn('flex h-full w-full items-center justify-center rounded-full bg-muted', className)}>
      <Text className="text-sm font-medium text-muted-foreground">{children}</Text>
    </View>
  );
}
