'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { FileText } from 'lucide-react';
import {
  templates,
  Template,
  TemplateCategory,
  templateCategories,
} from '@/lib/templateData';

export default function TemplatesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | 'All'>('All');

  const filteredTemplates = useMemo(() => {
    let filtered = templates;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.name.toLowerCase().includes(query) ||
          t.description.toLowerCase().includes(query)
      );
    }

    if (selectedCategory !== 'All') {
      filtered = filtered.filter((t) => t.category === selectedCategory);
    }

    return filtered;
  }, [searchQuery, selectedCategory]);

  const handleDeploy = (template: Template) => {
    router.push(`/dashboard/deploy?template=${template.id}`);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner':
        return 'bg-green-500';
      case 'Intermediate':
        return 'bg-yellow-500';
      case 'Advanced':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-[1400px] mx-auto px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight mb-2 text-white">Templates</h1>
          <p className="text-white/60 mb-6">Choose a template to get started quickly</p>
          
          <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-xl p-4">
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-2 bg-white/[0.05] border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white/[0.08] transition-all text-white placeholder:text-white/40"
              />

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as TemplateCategory | 'All')}
                className="px-4 py-2 bg-white/[0.05] border border-white/10 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white/[0.08] transition-all text-white"
              >
                <option value="All" className="bg-black/95 backdrop-blur text-white">All Categories</option>
                {templateCategories.map((category) => (
                  <option key={category} value={category} className="bg-black/95 backdrop-blur text-white">
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredTemplates.length > 0 ? (
          <div className="space-y-3">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                className="bg-white/[0.03] backdrop-blur-xl border border-white/10 hover:bg-white/[0.05] hover:border-white/20 rounded-lg p-6 transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0 mr-6">
                    <h3 className="text-base font-medium mb-1 text-white">{template.name}</h3>
                    <p className="text-sm text-white/60">{template.description}</p>
                  </div>

                  <div className="flex items-center gap-6">
                    <span className="text-xs px-2 py-1 bg-white/10 text-white/80 rounded">
                      {template.category}
                    </span>

                    <div className="flex items-center gap-2">
                      <div className={`w-[6px] h-[6px] rounded-full ${getDifficultyColor(template.difficulty)}`} />
                    </div>

                    <button
                      onClick={() => handleDeploy(template)}
                      className="text-blue-400 hover:text-blue-300 hover:underline text-sm font-medium"
                    >
                      Deploy
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 space-y-4">
            <FileText className="w-16 h-16 text-white/20 mx-auto" />
            <h3 className="text-white text-lg font-semibold">No templates found</h3>
            <p className="text-white/60">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
