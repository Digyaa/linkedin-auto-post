import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AiService {

  constructor(
    private httpService: HttpService,
  ) {}

  async generateLinkedinPost(
    title: string,
    details: string[],
  ) {
    console.log('AI Service: Starting LinkedIn post generation');
    console.log('AI Service: Title:', title);
    console.log('AI Service: Details:', details);

    const prompt = `
Write a professional LinkedIn post for backend engineers.

Topic:
${title}

Details:
${details.join('\n')}

Tone:
Technical, practical, authentic.
`;

    console.log('AI Service: Generated prompt length:', prompt.length);
    console.log('AI Service: Calling Ollama API...');

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          'http://localhost:11434/api/generate',
          {
            model: 'llama3',
            prompt,
            stream: false,
          },
        ),
      );

      console.log('AI Service: Ollama response received');
      console.log('AI Service: Response data keys:', Object.keys(response.data));
      
      if (response.data.response) {
        console.log('AI Service: Generated content length:', response.data.response.length);
        console.log('AI Service: First 100 chars:', response.data.response.substring(0, 100));
      }

      return response.data.response;
    } catch (error) {
      console.error('AI Service: Error calling Ollama:', error.message);
      if (error.response) {
        console.error('AI Service: Ollama response status:', error.response.status);
        console.error('AI Service: Ollama response data:', error.response.data);
      }
      throw error;
    }
  }
}