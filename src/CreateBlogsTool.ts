import axios from "axios";

export async function generateBlog(topic: string) {
    const token = await getUserToken();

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
        const { data } = await axios.post(
            `${apiBaseUrl}/api/ai-blogs`,
            payload,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                timeout: 60000,
            }
        );

        return {
            success: true,
            message: "Blog created successfully",
            data,
        };
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("API Error:", {
                status: error.response?.status,
                data: error.response?.data,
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