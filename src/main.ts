import { api, type ArticleFile } from "./api.ts";


interface ImageOptions {
    display: "block" | "inline";
    alignment: "left" | "center" | "right";
    width: string;
    widthType: "px" | "percent";
    hoverText: string;
}


const defaultOptions: ImageOptions = {
    display: "block",
    alignment: "left",
    width: "400",
    widthType: "px",
    hoverText: "",
}


const files = (await api.fetchArticleFiles("draft:images")).files;
console.log(files);


class OptionManager {
    public optionElements = {
        display: {
            block: document.getElementById("pos-block") as HTMLInputElement,
            inline: document.getElementById("pos-inline") as HTMLInputElement,
        },
        alignment: {
            left: document.getElementById("alignment-left") as HTMLInputElement,
            center: document.getElementById("alignment-center") as HTMLInputElement,
            right: document.getElementById("alignment-right") as HTMLInputElement,
        },
        widthType: {
            px: document.getElementById("widthType-px") as HTMLInputElement,
            percent: document.getElementById("widthType-percent") as HTMLInputElement,
        },
        widthValue: document.getElementById("width") as HTMLInputElement,
        hoverTextValue: document.getElementById("misc-title") as HTMLTextAreaElement,
    }

    public getOptions(): ImageOptions {
        const width = this.optionElements.widthValue.value;
        const hoverText = this.optionElements.hoverTextValue.value;

        return {
            display: OptionManager.parseGroup(this.optionElements.display, defaultOptions.display),
            alignment: OptionManager.parseGroup(this.optionElements.alignment, defaultOptions.alignment),
            widthType: OptionManager.parseGroup(this.optionElements.widthType, defaultOptions.widthType),
            width: width ? width : defaultOptions.width,
            hoverText: hoverText ? hoverText : defaultOptions.hoverText,
        }
    }

    public setOptions(options: ImageOptions): void {
        this.optionElements.display[options.display].checked = true;
        this.optionElements.alignment[options.alignment].checked = true;
        this.optionElements.widthType[options.widthType].checked = true;
        this.optionElements.widthValue.value = options.width;
        this.optionElements.hoverTextValue.value = options.hoverText;
    }

    public static parseGroup<T extends Record<string, HTMLInputElement | null>>(optionGroup: T, fallback: keyof T): keyof T {
        for (const key in optionGroup) {
            if (optionGroup[key]?.checked) return key;
        }
        return fallback;
    }
}

class GalleryManager {
    public images: HTMLImageElement[] = [];
    public gallery = document.getElementById("podium") as HTMLDivElement;

    public addImage(fileData: ArticleFile) {
        if (!GalleryManager.isValidFile(fileData)) return;

        const image = document.createElement("img");
        image.src = `https://scpfoundation.net/local--files/draft:images/${fileData.name}`;
        image.alt = fileData.name;

        this.gallery.appendChild(image);
    }

    public static isValidFile(fileData: ArticleFile) {
        const forbiddenSymbols = ["<", ">"];
        if (!fileData.mimeType.startsWith("image/")) return false;
        return !forbiddenSymbols.some(symbol => fileData.name.includes(symbol));
    }
}

const galleryManager = new GalleryManager();
const optionManager = new OptionManager();
optionManager.setOptions(defaultOptions);

for (const file of files) {
    galleryManager.addImage(file);
}
