import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateImage, generateText } from "ai";
import axios from "axios";

export async function generateBlog(topic: string) {
    const token = await getUserToken();

    const google = createGoogleGenerativeAI({
        apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    })

    if (!token) {
        throw new Error("Authentication token not found");
    }

    const apiBaseUrl = process.env.API_BASE_URL;

    if (!apiBaseUrl) {
        throw new Error("API_BASE_URL is not configured");
    }

    const payload = {
        title: topic,
        slug: slugify(topic),
    };

    try {

        if (!payload.title || !payload.slug) {
            return {
                success: false,
                message: "Title and slug are required",
            }
        }

        const { output } = await generateText({
            model: google("gemini-3.1-flash-lite-preview"),
            prompt: `
                    Write a comprehensive, SEO-optimized blog post on the topic: "${payload.title}".

                    Requirements:

                    * Create an engaging title that attracts clicks while remaining professional.
                    * Use a conversational yet authoritative tone.
                    * Begin with a compelling introduction that explains why the topic matters.
                    * Organize the content with clear H2 and H3 headings.
                    * Include practical examples, real-world use cases, and actionable insights.
                    * Explain technical concepts in simple language while maintaining accuracy.
                    * Add code examples where relevant and explain them thoroughly.
                    * Include best practices, common mistakes, and expert tips.
                    * Optimize the content for SEO without keyword stuffing.
                    * Include statistics or industry insights when appropriate.
                    * End with a concise conclusion and key takeaways.
                    
                    Format:
                    It should be an object having keys
                    title: string
                    slug: string
                    content: string
                    excerpt: string
                    tags: string[]

                    Additional Instructions:

                    * Target a word count of 1000 words.
                    * Ensure all information is up-to-date and factually accurate.
                    * Avoid generic filler content.
                    * Provide unique insights and practical value.
                        * Format the article using Markdown.
                        * Make the content suitable for publication on a professional technology blog.
                        * Create the Blog as Markdown
                        `,
        });

        // const { image } = await generateImage({
        //     model: google.image("imagen-4.0-fast-generate-001"),
        //     prompt: `
        //             Create a modern, eye-catching blog thumbnail for the article titled "${payload.title}".

        //             Design Style:

        //             Professional and high-quality
        //             Clean composition with strong visual hierarchy
        //             Vibrant colors and high contrast
        //             Modern tech-inspired aesthetic
        //             Suitable for a blog cover and social media sharing

        //             Visual Elements:

        //             Include imagery related to ${payload.title}
        //             Use relevant icons, illustrations, or realistic visuals
        //             Add subtle gradients and lighting effects
        //             Maintain ample whitespace for readability
        //             Technical Requirements:

        //             16:9 aspect ratio
        //             Ultra-high resolution
        //             Sharp details and crisp typography
        //             Professional blog banner quality
        //             No watermarks, logos, or unnecessary text`,
        // })

        // const imageBuffer = Buffer.from(image.uint8Array)

        // const uploadResponse = await axios.post(
        //     `${apiBaseUrl}/api/media`,
        //     {
        //         alt: "Blog thumbnail",
        //         filename: `${payload.slug}.png`,
        //         file: imageBuffer,
        //     },
        //     {
        //         headers: {
        //             "Authorization": `Bearer ${token}`,
        //             "Content-Type": "multipart/form-data",
        //         },
        //     }
        // )

        const blogData = JSON.parse(output);

        await axios.post(
            `${apiBaseUrl}/api/blogs`,
            {
                title: blogData.title,
                slug: payload.slug,
                content: blogData.content,
                excerpt: blogData.excerpt,
                // tags: blogData.tags,
                // image: uploadResponse.data.id,
            },
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        )

        return {
            success: true,
            message: "Blog created successfully",
        };
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("API Error:", {
                status: error.response?.status,
                data: JSON.stringify(error.response?.data),
                message: error.message,
            });

            return {
                success: false,
                message:
                    error.response?.data?.message ??
                    error.message ??
                    "Failed to create blog",
            };
        }

        console.error("Unexpected Error:", error);

        return {
            success: false,
            message: "Unexpected error occurred",
        };
    }
}


const getUserToken = async () => {
    const url = process.env.API_BASE_URL + "/api/users/login";
    const payload = {
        email: process.env.EMAIL,
        password: process.env.PASSWORD,
    };

    try {
        const response = await axios.post(url, payload);
        return response.data.token;
    } catch (error) {
        console.error("Error:", error);
        return null;
    }
}

const slugify = (text: string) => {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}
