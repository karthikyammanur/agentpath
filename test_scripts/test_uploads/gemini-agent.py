"""
AgentFlow Gemini Agent (Python)

This agent integrates with Google Gemini AI to provide intelligent responses.
It can be deployed through the AgentFlow deployment system.
"""

import json
import random
import datetime


class MockGeminiAgent:
    """Mock Gemini AI agent for demonstration purposes"""
    
    def __init__(self):
        self.responses = {
            'greeting': [
                "Hello! I'm a Gemini-powered AI agent deployed on AgentFlow. How can I help you today?",
                "Hi there! I'm an intelligent assistant running on AgentFlow. What would you like to know?",
                "Greetings! I'm a Gemini AI agent. I'm here to assist with your questions."
            ],
            'agentflow': [
                "AgentFlow is a cutting-edge platform for deploying and managing AI agents at scale. It provides secure sandboxing, real-time monitoring, and seamless deployment.",
                "With AgentFlow, you can deploy AI agents in seconds with features like auto-scaling, comprehensive analytics, and production-grade security.",
                "AgentFlow simplifies AI agent deployment with its intuitive interface, robust infrastructure, and enterprise-grade reliability."
            ],
            'technical': [
                "I can help with technical questions about AI development, deployment strategies, and best practices for scaling AI systems.",
                "Let me assist you with technical implementation details, API integration, or performance optimization for your AI agents.",
                "I'm here to provide technical guidance on AI architecture, deployment patterns, and production considerations."
            ],
            'python': [
                "Python is an excellent choice for AI development! It offers rich libraries like TensorFlow, PyTorch, and scikit-learn.",
                "With Python, you can build powerful AI agents using frameworks like LangChain, OpenAI's API, or Google's AI libraries.",
                "Python's simplicity and extensive ecosystem make it perfect for rapid AI prototyping and production deployment."
            ],
            'default': [
                "That's an interesting question! Let me help you with that. Could you provide more details?",
                "I'd be happy to assist you. Can you tell me more about what you're looking for?",
                "I'm here to help! Could you clarify what specific information you need?"
            ]
        }
    
    def generate_response(self, input_text):
        """Generate a response based on input text"""
        text = input_text.lower()
        
        response_category = 'default'
        
        if any(word in text for word in ['hello', 'hi', 'hey', 'greet']):
            response_category = 'greeting'
        elif any(word in text for word in ['agentflow', 'platform', 'deploy']):
            response_category = 'agentflow'
        elif any(word in text for word in ['technical', 'api', 'code', 'development']):
            response_category = 'technical'
        elif any(word in text for word in ['python', 'programming', 'language']):
            response_category = 'python'
        
        category_responses = self.responses[response_category]
        random_response = random.choice(category_responses)
        
        return {
            'text': random_response,
            'model': 'gemini-mock-python',
            'timestamp': datetime.datetime.now().isoformat(),
            'confidence': 0.9,
            'category': response_category
        }


def generate_conversation_id():
    """Generate a unique conversation ID"""
    import time
    return f"conv_py_{int(time.time() * 1000)}_{random.randint(100, 999)}"


def main(input_data):
    """
    Main agent function that handles incoming requests
    
    Args:
        input_data: The input data from the user (string or dict)
    
    Returns:
        dict: Response object with AI-generated content
    """
    try:
        # Initialize the Gemini agent
        gemini_agent = MockGeminiAgent()
        
        # Handle different input types
        message = ''
        
        if isinstance(input_data, str):
            message = input_data
        elif isinstance(input_data, dict):
            if 'message' in input_data:
                message = input_data['message']
            elif 'text' in input_data:
                message = input_data['text']
            elif 'query' in input_data:
                message = input_data['query']
            else:
                message = 'Hello! How can I help you today?'
        else:
            message = str(input_data) if input_data else 'Hello! How can I help you today?'
        
        print(f"Gemini Agent (Python) received message: \"{message}\"")
        
        # Generate response using Gemini
        response = gemini_agent.generate_response(message)
        
        # Format the response
        result = {
            'success': True,
            'response': response['text'],
            'metadata': {
                'agent': 'Gemini AI Agent (Python)',
                'model': response['model'],
                'timestamp': response['timestamp'],
                'confidence': response['confidence'],
                'category': response['category'],
                'input_length': len(message),
                'response_length': len(response['text']),
                'language': 'python'
            },
            'conversation_id': generate_conversation_id()
        }
        
        print('Gemini Agent (Python) response generated successfully')
        return result
        
    except Exception as error:
        print(f'Gemini Agent (Python) error: {error}')
        
        return {
            'success': False,
            'error': 'Failed to generate response',
            'message': 'I apologize, but I encountered an error while processing your request. Please try again.',
            'timestamp': datetime.datetime.now().isoformat(),
            'language': 'python'
        }


def test_agent():
    """Test function for the agent"""
    test_inputs = [
        'Hello there!',
        'Tell me about AgentFlow',
        'How do I deploy an AI agent?',
        'What are the technical requirements?',
        'Tell me about Python for AI',
        {'message': 'Can you help me with scaling?'},
        {'query': 'What is the best practice for monitoring?'}
    ]
    
    print('Testing Gemini Agent (Python)...')
    
    for index, input_data in enumerate(test_inputs):
        try:
            result = main(input_data)
            print(f'Test {index + 1}:')
            print(f'Input: {json.dumps(input_data) if isinstance(input_data, dict) else input_data}')
            print(f'Output: {json.dumps(result, indent=2)}')
            print('---')
        except Exception as error:
            print(f'Test {index + 1} failed: {error}')


if __name__ == '__main__':
    # For testing purposes (won't run in production)
    test_agent()