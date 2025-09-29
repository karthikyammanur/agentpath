'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  SortDesc,
  Grid3X3,
  List,
  Star,
  TrendingUp,
  Clock,
  Sparkles,
  ChevronDown,
  X
} from 'lucide-react';
import { TemplateCard } from '@/components/TemplateCard';
import { TemplateModal } from '@/components/TemplateModal';
import { 
  PageTransition, 
  StaggerContainer, 
  AnimatedWrapper,
  AnimatedCard
} from '@/components/AnimatedWrapper';
import { 
  TemplateCardSkeleton, 
  GridSkeleton,
  LoadingWrapper 
} from '@/components/SkeletonLoaders';
import {
  templates,
  Template,
  TemplateCategory,
  templateCategories,
  getFeaturedTemplates,
  getTrendingTemplates,
  getNewestTemplates,
  searchTemplates,
  getTemplatesByCategory,
  filterTemplatesByDifficulty
} from '@/lib/templateData';

type SortOption = 'popular' | 'trending' | 'newest' | 'rating' | 'name';
type ViewMode = 'grid' | 'list';

export default function TemplatesPage() {
  // Loading states
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | 'All'>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Simulate loading on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);
    
    return () => clearTimeout(timer);
  }, []);

  // Simulate search loading
  useEffect(() => {
    if (searchQuery.trim()) {
      setIsSearching(true);
      const timer = setTimeout(() => {
        setIsSearching(false);
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [searchQuery]);

  // Filter and sort templates
  const filteredAndSortedTemplates = useMemo(() => {
    let filtered = templates;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = searchTemplates(searchQuery.trim());
    }

    // Apply category filter
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(template => template.category === selectedCategory);
    }

    // Apply difficulty filter
    if (selectedDifficulty !== 'All') {
      filtered = filtered.filter(template => template.difficulty === selectedDifficulty);
    }

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.deployments - a.deployments;
        case 'trending':
          return (b.trending ? 1 : 0) - (a.trending ? 1 : 0);
        case 'newest':
          return (b.newest ? 1 : 0) - (a.newest ? 1 : 0);
        case 'rating':
          return b.rating - a.rating;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchQuery, selectedCategory, selectedDifficulty, sortBy]);

  const handlePreview = (template: Template) => {
    setSelectedTemplate(template);
    setIsModalOpen(true);
  };

  const handleDeploy = (template: Template) => {
    // In a real app, this would trigger the deployment process
    console.log('Deploying template:', template.name);
    alert(`Starting deployment of "${template.name}"...\n\nThis would redirect to the deployment configuration page.`);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setSortBy('popular');
  };

  const activeFiltersCount = [
    searchQuery.trim() !== '',
    selectedCategory !== 'All',
    selectedDifficulty !== 'All'
  ].filter(Boolean).length;

  return (
    <PageTransition className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <AnimatedWrapper 
            variant="fadeInUp" 
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              AI Agent Templates
            </h1>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Jumpstart your AI projects with our curated collection of pre-built agent templates. 
              From customer service to data analysis, deploy production-ready AI agents in minutes.
            </p>
          </AnimatedWrapper>

          {/* Stats */}
          <StaggerContainer 
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
            staggerDelay={0.1}
          >
            <AnimatedWrapper variant="staggerItem">
              <AnimatedCard className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                <div className="text-2xl font-bold text-blue-600 mb-1">{templates.length}</div>
                <div className="text-sm text-blue-700">Total Templates</div>
              </AnimatedCard>
            </AnimatedWrapper>
            <AnimatedWrapper variant="staggerItem">
              <AnimatedCard className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg border border-yellow-100">
                <div className="text-2xl font-bold text-orange-600 mb-1">{getFeaturedTemplates().length}</div>
                <div className="text-sm text-orange-700">Featured</div>
              </AnimatedCard>
            </AnimatedWrapper>
            <AnimatedWrapper variant="staggerItem">
              <AnimatedCard className="text-center p-4 bg-gradient-to-br from-pink-50 to-red-50 rounded-lg border border-pink-100">
                <div className="text-2xl font-bold text-red-600 mb-1">{getTrendingTemplates().length}</div>
                <div className="text-sm text-red-700">Trending</div>
              </AnimatedCard>
            </AnimatedWrapper>
            <AnimatedWrapper variant="staggerItem">
              <AnimatedCard className="text-center p-4 bg-gradient-to-br from-green-50 to-teal-50 rounded-lg border border-green-100">
                <div className="text-2xl font-bold text-green-600 mb-1">{getNewestTemplates().length}</div>
                <div className="text-sm text-green-700">New This Month</div>
              </AnimatedCard>
            </AnimatedWrapper>
          </StaggerContainer>

          {/* Search and Filters */}
          <AnimatedWrapper 
            variant="fadeInScale" 
            delay={0.4}
            className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm"
          >
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Category Filter */}
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as TemplateCategory | 'All')}
                  className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-3 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="All">All Categories</option>
                  {templateCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
              </div>

              {/* Difficulty Filter */}
              <div className="relative">
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-3 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="All">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
              </div>

              {/* Sort */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-3 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="popular">Most Popular</option>
                  <option value="trending">Trending</option>
                  <option value="newest">Newest</option>
                  <option value="rating">Highest Rated</option>
                  <option value="name">Name (A-Z)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
              </div>

              {/* View Mode Toggle */}
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-3 ${
                    viewMode === 'grid'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-400 hover:text-gray-600'
                  } transition-colors`}
                >
                  <Grid3X3 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-3 ${
                    viewMode === 'list'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-400 hover:text-gray-600'
                  } transition-colors`}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Active Filters */}
            {activeFiltersCount > 0 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} applied
                  </span>
                  {searchQuery && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      Search: {searchQuery}
                    </span>
                  )}
                  {selectedCategory !== 'All' && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      {selectedCategory}
                    </span>
                  )}
                  {selectedDifficulty !== 'All' && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                      {selectedDifficulty}
                    </span>
                  )}
                </div>
                <button
                  onClick={clearFilters}
                  className="text-sm text-gray-500 hover:text-gray-700 flex items-center space-x-1"
                >
                  <X className="w-4 h-4" />
                  <span>Clear all</span>
                </button>
              </div>
            )}
          </AnimatedWrapper>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">
            {filteredAndSortedTemplates.length} Template{filteredAndSortedTemplates.length !== 1 ? 's' : ''}
            {selectedCategory !== 'All' && ` in ${selectedCategory}`}
          </h2>
          
          {filteredAndSortedTemplates.length > 0 && (
            <div className="text-sm text-gray-500">
              Sorted by {sortBy.replace(/([A-Z])/g, ' $1').toLowerCase()}
            </div>
          )}
        </div>

        {/* Template Grid */}
        <LoadingWrapper
          isLoading={isLoading || isSearching}
          skeleton={
            <GridSkeleton
              columns={viewMode === 'grid' ? 3 : 1}
              rows={2}
              CardComponent={TemplateCardSkeleton}
            />
          }
        >
          {filteredAndSortedTemplates.length > 0 ? (
            <StaggerContainer
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'
                  : 'space-y-4'
              }
              staggerDelay={0.08}
            >
              <AnimatePresence mode="popLayout">
                {filteredAndSortedTemplates.map((template, index) => (
                  <AnimatedWrapper
                    key={template.id}
                    variant="staggerItem"
                  >
                    <TemplateCard
                      template={template}
                      onPreview={handlePreview}
                      onDeploy={handleDeploy}
                    />
                  </AnimatedWrapper>
                ))}
              </AnimatePresence>
            </StaggerContainer>
          ) : (
            <AnimatedWrapper
              variant="fadeInUp"
              className="text-center py-12"
            >
              <div className="text-gray-400 mb-4">
                <Search className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No templates found</h3>
              <p className="text-gray-600 mb-6">
                Try adjusting your search criteria or filters to find what you're looking for.
              </p>
              <button
                onClick={clearFilters}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Clear Filters
              </button>
            </AnimatedWrapper>
          )}
        </LoadingWrapper>
      </div>

      {/* Featured Section - Show only when no filters are active */}
      {activeFiltersCount === 0 && !isLoading && (
        <div className="bg-white border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <AnimatedWrapper 
              variant="fadeInUp"
              delay={0.8}
              className="text-center mb-8"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-4 flex items-center justify-center space-x-2">
                <Sparkles className="w-8 h-8 text-yellow-500" />
                <span>Featured Templates</span>
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Hand-picked templates that showcase the best of AgentFlow's capabilities.
              </p>
            </AnimatedWrapper>
            
            <StaggerContainer 
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
              staggerDelay={0.1}
            >
              {getFeaturedTemplates().slice(0, 6).map((template, index) => (
                <AnimatedWrapper
                  key={`featured-${template.id}`}
                  variant="staggerItem"
                >
                  <TemplateCard
                    template={template}
                    onPreview={handlePreview}
                    onDeploy={handleDeploy}
                  />
                </AnimatedWrapper>
              ))}
            </StaggerContainer>
          </div>
        </div>
      )}

      {/* Template Modal */}
      <TemplateModal
        template={selectedTemplate}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTemplate(null);
        }}
        onDeploy={handleDeploy}
      />
    </PageTransition>
  );
}