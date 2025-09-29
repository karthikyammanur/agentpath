import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Client-side Supabase instance
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side Supabase instance with service role (for admin operations)
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin = supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : null;

// Database Types
export interface User {
  id: string;
  email: string;
  name?: string;
  github_username?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Agent {
  id: string;
  user_id: string;
  name: string;
  display_name: string;
  description: string;
  code?: string;
  template_id?: string;
  status: 'draft' | 'deploying' | 'running' | 'stopped' | 'error';
  deployed_url?: string;
  configuration: Record<string, any>;
  environment_variables: Record<string, string>;
  created_at: string;
  updated_at: string;
}

export interface Deployment {
  id: string;
  agent_id: string;
  status: 'pending' | 'building' | 'deployed' | 'failed';
  logs: string[];
  deployed_at?: string;
  deployed_url?: string;
  environment: 'development' | 'staging' | 'production';
  build_info: Record<string, any>;
  created_at: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  code_template: string;
  configuration_schema: Record<string, any>;
  is_featured: boolean;
  is_trending: boolean;
  tags: string[];
  created_at: string;
}

// Database helper functions
export const db = {
  // Users
  async getUser(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('Error fetching user:', error);
      return null;
    }
    
    return data;
  },

  async getUserByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (error) {
      console.error('Error fetching user by email:', error);
      return null;
    }
    
    return data;
  },

  async createUser(userData: Partial<User>): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
      .single();
    
    if (error) {
      console.error('Error creating user:', error);
      return null;
    }
    
    return data;
  },

  // Agents
  async getUserAgents(userId: string): Promise<Agent[]> {
    const { data, error } = await supabase
      .from('agents')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching agents:', error);
      return [];
    }
    
    return data || [];
  },

  async getAgent(id: string, userId?: string): Promise<Agent | null> {
    let query = supabase
      .from('agents')
      .select('*')
      .eq('id', id);
    
    if (userId) {
      query = query.eq('user_id', userId);
    }
    
    const { data, error } = await query.single();
    
    if (error) {
      console.error('Error fetching agent:', error);
      return null;
    }
    
    return data;
  },

  async createAgent(agentData: Omit<Agent, 'id' | 'created_at' | 'updated_at'>): Promise<Agent | null> {
    const { data, error } = await supabase
      .from('agents')
      .insert([agentData])
      .select()
      .single();
    
    if (error) {
      console.error('Error creating agent:', error);
      return null;
    }
    
    return data;
  },

  async updateAgent(id: string, updates: Partial<Agent>, userId?: string): Promise<Agent | null> {
    let query = supabase
      .from('agents')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id);
    
    if (userId) {
      query = query.eq('user_id', userId);
    }
    
    const { data, error } = await query.select().single();
    
    if (error) {
      console.error('Error updating agent:', error);
      return null;
    }
    
    return data;
  },

  async deleteAgent(id: string, userId?: string): Promise<boolean> {
    let query = supabase
      .from('agents')
      .delete()
      .eq('id', id);
    
    if (userId) {
      query = query.eq('user_id', userId);
    }
    
    const { error } = await query;
    
    if (error) {
      console.error('Error deleting agent:', error);
      return false;
    }
    
    return true;
  },

  // Deployments
  async getAgentDeployments(agentId: string): Promise<Deployment[]> {
    const { data, error } = await supabase
      .from('deployments')
      .select('*')
      .eq('agent_id', agentId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching deployments:', error);
      return [];
    }
    
    return data || [];
  },

  async createDeployment(deploymentData: Omit<Deployment, 'id' | 'created_at'>): Promise<Deployment | null> {
    const { data, error } = await supabase
      .from('deployments')
      .insert([deploymentData])
      .select()
      .single();
    
    if (error) {
      console.error('Error creating deployment:', error);
      return null;
    }
    
    return data;
  },

  async updateDeployment(id: string, updates: Partial<Deployment>): Promise<Deployment | null> {
    const { data, error } = await supabase
      .from('deployments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Error updating deployment:', error);
      return null;
    }
    
    return data;
  },

  // Templates
  async getTemplates(): Promise<Template[]> {
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching templates:', error);
      return [];
    }
    
    return data || [];
  },

  async getTemplate(id: string): Promise<Template | null> {
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('Error fetching template:', error);
      return null;
    }
    
    return data;
  }
};

// Service Classes for API routes
export class AgentService {
  static async createAgent(agentData: any) {
    return db.createAgent(agentData);
  }

  static async getAgentById(id: string) {
    return db.getAgent(id);
  }

  static async getAgentByName(userId: string, name: string): Promise<Agent | null> {
    const { data, error } = await supabase
      .from('agents')
      .select('*')
      .eq('user_id', userId)
      .eq('name', name)
      .single();
    
    if (error) {
      return null;
    }
    
    return data;
  }

  static async getAgentsByUserId(userId: string, filters?: any, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let query = supabase
      .from('agents')
      .select('*')
      .eq('user_id', userId);

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching agents:', error);
      return [];
    }

    return data || [];
  }

  static async updateAgent(id: string, updates: any) {
    return db.updateAgent(id, updates);
  }

  static async deleteAgent(id: string) {
    return db.deleteAgent(id);
  }
}

export class DeploymentService {
  static async createDeployment(deploymentData: any) {
    return db.createDeployment(deploymentData);
  }

  static async getDeploymentById(id: string): Promise<Deployment | null> {
    const { data, error } = await supabase
      .from('deployments')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      return null;
    }
    
    return data;
  }

  static async getDeploymentsByUserId(userId: string, filters?: any, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    // Join with agents table to filter by user_id
    let query = supabase
      .from('deployments')
      .select(`
        *,
        agents!inner(user_id)
      `)
      .eq('agents.user_id', userId);

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters?.environment) {
      query = query.eq('environment', filters.environment);
    }
    
    if (filters?.agentId) {
      query = query.eq('agent_id', filters.agentId);
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching deployments:', error);
      return [];
    }

    return data || [];
  }

  static async updateDeploymentStatus(id: string, status: string, updates?: any) {
    return db.updateDeployment(id, { status, ...updates });
  }
}

export class TemplateService {
  static async getTemplates(filters?: any, search?: string, page = 1, limit = 12) {
    const offset = (page - 1) * limit;
    let query = supabase.from('templates').select('*');

    if (filters?.category) {
      query = query.eq('category', filters.category);
    }
    
    if (filters?.isFeatured) {
      query = query.eq('is_featured', true);
    }
    
    if (filters?.isTrending) {
      query = query.eq('is_trending', true);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching templates:', error);
      return [];
    }

    return data || [];
  }

  static async getFeaturedTemplates() {
    return this.getTemplates({ isFeatured: true });
  }

  static async getTrendingTemplates() {
    return this.getTemplates({ isTrending: true });
  }
}

export default supabase;