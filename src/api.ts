export interface UserData {
    type: "system" | "anonymous" | "bot" | "normal" | "wikidot";
    id?: number;
    avatar?: string;
    name: string;
    username: string;
    showAvatar: boolean;
    editor?: boolean;
    staff?: boolean;
    admin?: boolean;
    roles?: string;
}
export interface ArticleFile {
    id: number;
    name: string;
    createdAt: string;
    author: UserData;
    mimeType: string;
    size: number;
}
export interface ArticleFiles {
    pageId: string;
    files: ArticleFile[];
    softLimit: number;
    hardLimit: number;
    softUsed: number;
    hardUsed: number;
}

export const api = {
    async fetchArticleFiles(pageId: string): Promise<ArticleFiles> {
        const response = await fetch(`https://scpfoundation.net/api/articles/${pageId}/files`);
        return await response.json();
    }
}
