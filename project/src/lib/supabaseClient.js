import { createClient } from '@supabase/supabase-js';

class SupabaseClient {
  constructor() {
    this.url = import.meta.env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    this.key = import.meta.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
    this.client = null;
  }

  initialize() {
    if (!this.url || !this.key) {
      console.error('Supabase URL and key are required. Please check your environment variables.');
      console.error('VITE_SUPABASE_URL:', this.url ? 'Set' : 'Missing');
      console.error('VITE_SUPABASE_ANON_KEY:', this.key ? 'Set' : 'Missing');
      
      // Return a mock client for development
      this.client = {
        auth: {
          signUp: () => Promise.resolve({ data: { user: null, session: null }, error: new Error('Supabase not configured') }),
          signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: new Error('Supabase not configured') }),
          signOut: () => Promise.resolve({ error: new Error('Supabase not configured') })
        },
        from: () => ({
          insert: () => ({ select: () => ({ single: () => Promise.reject(new Error('Supabase not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.')) }) }),
          select: () => ({ eq: () => ({ single: () => Promise.reject(new Error('Supabase not configured')) }) }),
          update: () => ({ eq: () => ({ select: () => ({ single: () => Promise.reject(new Error('Supabase not configured')) }) }) }),
          delete: () => ({ eq: () => Promise.reject(new Error('Supabase not configured')) })
        })
      };
      return this;
    }

    this.client = createClient(this.url, this.key, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    });
    
    console.log('✅ Supabase client initialized successfully');
    console.log('🔗 Connected to:', this.url);
    
    // Test connection
    this.testConnection();
    
    return this;
  }

  // Test Supabase connection
  async testConnection() {
    try {
      // Skip connection test if Supabase is not configured
      if (!this.url || !this.key) {
        console.log('⚠️ Supabase not configured - skipping connection test');
        return;
      }

      const { data, error } = await this.client
        .from('trips')
        .select('count', { count: 'exact', head: true });
      
      if (error) {
        console.error('❌ Supabase connection test failed:', error.message);
      } else {
        console.log('✅ Supabase connection test successful');
      }
    } catch (error) {
      console.warn('⚠️ Supabase connection test failed:', error.message);
      console.log('💡 This is expected if Supabase credentials are not configured in .env file');
    }
  }

  // User Authentication
  async signUp(email, password) {
    try {
      const { data, error } = await this.client.auth.signUp({
        email,
        password,
      });
      
      if (error) throw error;
      return { user: data.user, session: data.session };
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    }
  }

  async signIn(email, password) {
    try {
      const { data, error } = await this.client.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      return { user: data.user, session: data.session };
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  }

  async signOut() {
    try {
      const { error } = await this.client.auth.signOut();
      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  }

  // Trip Management
  async createTrip(tripData) {
    try {
      if (!this.client || !this.url || !this.key) {
        throw new Error('Supabase not properly configured. Please check your environment variables.');
      }

      const { data, error } = await this.client
        .from('trips')
        .insert([{
          destination: tripData.destination,
          start_date: tripData.startDate,
          end_date: tripData.endDate,
          group_size: tripData.groupSize || 1,
          trip_type: tripData.tripType || 'leisure'
        }])
        .select()
        .single();
        
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Create trip error:', error);
      throw new Error(`Failed to create trip: ${error.message}`);
    }
  }

  async createItineraryDays(tripId, days) {
    try {
      if (!this.client || !this.url || !this.key) {
        throw new Error('Supabase not properly configured. Please check your environment variables.');
      }

      const dayInserts = days.map(day => ({
        trip_id: tripId,
        day_number: day.day,
        date: day.date
      }));

      const { data, error } = await this.client
        .from('itinerary_days')
        .insert(dayInserts)
        .select();
        
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Create itinerary days error:', error);
      throw new Error(`Failed to create itinerary days: ${error.message}`);
    }
  }

  async createItineraryActivities(dayId, activities) {
    try {
      if (!this.client || !this.url || !this.key) {
        throw new Error('Supabase not properly configured. Please check your environment variables.');
      }

      const activityInserts = activities.map(activity => ({
        day_id: dayId,
        time: activity.time,
        name: activity.name,
        cost: activity.cost || 0
      }));

      const { data, error } = await this.client
        .from('itinerary_activities')
        .insert(activityInserts)
        .select();
        
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Create itinerary activities error:', error);
      throw new Error(`Failed to create activities: ${error.message}`);
    }
  }

  async saveCompleteItinerary(tripData, itinerary) {
    try {
      if (!this.client || !this.url || !this.key) {
        throw new Error('Supabase not properly configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
      }

      // 1. Create the trip
      const trip = await this.createTrip(tripData);
      console.log('Created trip:', trip);

      // 2. Create itinerary days
      const days = await this.createItineraryDays(trip.id, itinerary.days);
      console.log('Created days:', days);

      // 3. Create activities for each day
      for (let i = 0; i < days.length; i++) {
        const day = days[i];
        const dayActivities = itinerary.days[i].activities;
        
        if (dayActivities && dayActivities.length > 0) {
          await this.createItineraryActivities(day.id, dayActivities);
        }
      }

      return trip;
    } catch (error) {
      console.error('Save complete itinerary error:', error);
      throw new Error(`Failed to save itinerary: ${error.message}`);
    }
  }

  async getTripWithItinerary(tripId) {
    try {
      // Fetch trip details
      const { data: trip, error: tripError } = await this.client
        .from('trips')
        .select('*')
        .eq('id', tripId)
        .single();

      if (tripError) throw tripError;

      // Fetch itinerary days
      const { data: days, error: daysError } = await this.client
        .from('itinerary_days')
        .select('*')
        .eq('trip_id', tripId)
        .order('day_number');

      if (daysError) throw daysError;

      // Fetch activities for each day
      const daysWithActivities = await Promise.all(
        days.map(async (day) => {
          const { data: activities, error: activitiesError } = await this.client
            .from('itinerary_activities')
            .select('*')
            .eq('day_id', day.id)
            .order('time');

          if (activitiesError) throw activitiesError;

          return {
            day: day.day_number,
            date: day.date,
            activities: activities
          };
        })
      );

      return {
        id: trip.id,
        destination: trip.destination,
        startDate: trip.start_date,
        endDate: trip.end_date,
        tripType: trip.trip_type,
        groupSize: trip.group_size,
        itinerary: {
          days: daysWithActivities
        }
      };
    } catch (error) {
      console.error('Get trip with itinerary error:', error);
      throw error;
    }
  }

  // Trip Notes Management
  async createTripNote(tripId, content) {
    try {
      if (!this.client || !this.url || !this.key) {
        throw new Error('Supabase not properly configured. Please check your environment variables.');
      }

      const { data, error } = await this.client
        .from('trip_notes')
        .insert([{
          trip_id: tripId,
          content: content
        }])
        .select()
        .single();
        
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Create trip note error:', error);
      throw new Error(`Failed to create note: ${error.message}`);
    }
  }

  async getTripNotes(tripId) {
    try {
      if (!this.client || !this.url || !this.key) {
        throw new Error('Supabase not properly configured. Please check your environment variables.');
      }

      const { data, error } = await this.client
        .from('trip_notes')
        .select('*')
        .eq('trip_id', tripId)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get trip notes error:', error);
      throw new Error(`Failed to fetch notes: ${error.message}`);
    }
  }

  async updateTripNote(noteId, content) {
    try {
      if (!this.client || !this.url || !this.key) {
        throw new Error('Supabase not properly configured. Please check your environment variables.');
      }

      const { data, error } = await this.client
        .from('trip_notes')
        .update({ content: content })
        .eq('id', noteId)
        .select()
        .single();
        
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Update trip note error:', error);
      throw new Error(`Failed to update note: ${error.message}`);
    }
  }

  async deleteTripNote(noteId) {
    try {
      if (!this.client || !this.url || !this.key) {
        throw new Error('Supabase not properly configured. Please check your environment variables.');
      }

      const { error } = await this.client
        .from('trip_notes')
        .delete()
        .eq('id', noteId);
        
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Delete trip note error:', error);
      throw new Error(`Failed to delete note: ${error.message}`);
    }
  }

  async getUserTrips(userId) {
    try {
      const { data, error } = await this.client
        .from('trips')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Get user trips error:', error);
      throw error;
    }
  }

  async updateTrip(tripId, updates) {
    try {
      const { data, error } = await this.client
        .from('trips')
        .update(updates)
        .eq('id', tripId)
        .select()
        .single();
        
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Update trip error:', error);
      throw error;
    }
  }

  async deleteTrip(tripId) {
    try {
      const { error } = await this.client
        .from('trips')
        .delete()
        .eq('id', tripId);
        
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Delete trip error:', error);
      throw error;
    }
  }
}

export default new SupabaseClient().initialize();