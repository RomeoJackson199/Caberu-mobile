import React from 'react';
import { View, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/native/Card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/native/Avatar';

export default function DentistsScreen() {
  const { data: dentists, isLoading } = useQuery({
    queryKey: ['dentists'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dentists')
        .select('*')
        .eq('is_active', true)
        .order('first_name');

      if (error) throw error;
      return data;
    },
  });

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      {/* Header */}
      <View className="border-b border-border bg-card px-4 py-4">
        <Text className="text-2xl font-bold text-foreground">Our Dentists</Text>
      </View>

      <ScrollView className="flex-1 p-4">
        {isLoading ? (
          <Text className="text-center text-muted-foreground">Loading...</Text>
        ) : (
          dentists?.map((dentist) => (
            <Card key={dentist.id} className="mb-4">
              <View className="flex-row items-center">
                <Avatar className="m-4 h-16 w-16">
                  {dentist.avatar_url ? (
                    <AvatarImage source={{ uri: dentist.avatar_url }} />
                  ) : (
                    <AvatarFallback>
                      {dentist.first_name?.[0]}
                      {dentist.last_name?.[0]}
                    </AvatarFallback>
                  )}
                </Avatar>
                <View className="flex-1 pr-4">
                  <Text className="text-lg font-semibold text-foreground">
                    Dr. {dentist.first_name} {dentist.last_name}
                  </Text>
                  {dentist.specialization && (
                    <Text className="mt-1 text-sm text-muted-foreground">
                      {dentist.specialization}
                    </Text>
                  )}
                  {dentist.phone && (
                    <Text className="mt-1 text-sm text-muted-foreground">
                      📞 {dentist.phone}
                    </Text>
                  )}
                  {dentist.email && (
                    <Text className="mt-1 text-sm text-muted-foreground">
                      ✉️ {dentist.email}
                    </Text>
                  )}
                </View>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
