import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/native/Card';
import { Button } from '@/components/native/Button';
import { format } from 'date-fns';

export default function AppointmentsScreen() {
  const { t } = useLanguage();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
  }, []);

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['appointments', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          dentists (
            first_name,
            last_name,
            specialization
          )
        `)
        .eq('user_id', user.id)
        .order('scheduled_time', { ascending: true });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-center text-lg text-muted-foreground">
            Please sign in to view your appointments
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const upcoming = appointments?.filter(
    (apt) => new Date(apt.scheduled_time) >= new Date()
  );
  const past = appointments?.filter(
    (apt) => new Date(apt.scheduled_time) < new Date()
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      {/* Header */}
      <View className="border-b border-border bg-card px-4 py-4">
        <Text className="text-2xl font-bold text-foreground">{t.myAppointments}</Text>
      </View>

      <ScrollView className="flex-1 p-4">
        {isLoading ? (
          <Text className="text-center text-muted-foreground">{t.loading}</Text>
        ) : (
          <>
            {/* Upcoming Appointments */}
            <Text className="mb-4 text-lg font-semibold text-foreground">
              {t.upcomingAppointments}
            </Text>
            {upcoming && upcoming.length > 0 ? (
              upcoming.map((appointment) => (
                <Card key={appointment.id} className="mb-4">
                  <CardHeader>
                    <CardTitle>
                      Dr. {appointment.dentists?.first_name} {appointment.dentists?.last_name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Text className="text-sm text-muted-foreground">
                      {format(new Date(appointment.scheduled_time), 'PPpp')}
                    </Text>
                    <Text className="mt-2 text-sm text-foreground">
                      {appointment.appointment_type}
                    </Text>
                    <View className="mt-4 flex-row gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        {t.reschedule}
                      </Button>
                      <Button variant="destructive" size="sm" className="flex-1">
                        {t.cancelAppointment}
                      </Button>
                    </View>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Text className="mb-8 text-center text-muted-foreground">
                {t.noUpcomingAppointments}
              </Text>
            )}

            {/* Past Appointments */}
            <Text className="mb-4 mt-6 text-lg font-semibold text-foreground">
              {t.pastAppointments}
            </Text>
            {past && past.length > 0 ? (
              past.map((appointment) => (
                <Card key={appointment.id} className="mb-4">
                  <CardHeader>
                    <CardTitle>
                      Dr. {appointment.dentists?.first_name} {appointment.dentists?.last_name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Text className="text-sm text-muted-foreground">
                      {format(new Date(appointment.scheduled_time), 'PPpp')}
                    </Text>
                    <Text className="mt-2 text-sm text-foreground">
                      {appointment.appointment_type}
                    </Text>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Text className="text-center text-muted-foreground">
                {t.noPastAppointments}
              </Text>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
