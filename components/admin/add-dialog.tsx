import React, { useId } from 'react'
import { DialogHeader, DialogFooter, Dialog, DialogContent, DialogTitle, DialogDescription } from '../ui/dialog'
import { Button } from '../ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Label } from '../ui/label'
import { Bell } from 'lucide-react'
import { Switch } from '../ui/switch'

type AddDialogProps = {
    tabs: { value: string; label: string }[]
    tabContent: { value: string; content: React.ReactNode }[]
    onOpen: boolean
    onOpenChange: (open: boolean) => void
    title: string
    description: string
    onContinue: () => void
    onCancel: () => void
    continueButtonText?: string
    continueButtonDisabled?: boolean
    checked?: boolean
    onCheckedChange?: (checked: boolean) => void
}

const AddDialog = (props: AddDialogProps) => {
    const {
        checked,
        onCheckedChange,
        onCancel,
        onContinue,
        continueButtonText,
        continueButtonDisabled,
    } = props
    const notifyId = useId()
    const notifyHintId = useId()
    return (
        <Dialog open={props.onOpen} onOpenChange={props.onOpenChange}>
            <DialogContent className="flex max-h-[95vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[700px]">
                <DialogHeader className="shrink-0 px-6 pt-6">
                    <DialogTitle>{props.title}</DialogTitle>
                    <DialogDescription>
                        {props.description}
                    </DialogDescription>
                </DialogHeader>
                <Tabs
                    defaultValue={props.tabs[0]?.value ?? "basic"}
                    className="flex min-h-0 flex-1 flex-col overflow-hidden pb-4"
                >
                    <div className="shrink-0 px-6 pt-4">
                        <TabsList className={`grid w-full ${props.tabs.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                            {props.tabs.map((tab, index) => (
                                <TabsTrigger key={index} value={tab.value}>
                                    {tab.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto px-6">
                        {props.tabContent.map((content, index) => (
                            <TabsContent key={index} value={props.tabs[index].value}>
                                {content.content}
                            </TabsContent>
                        ))}
                    </div>
                </Tabs>
                <DialogFooter className="shrink-0 flex-col gap-4 border-t px-6 py-4 sm:flex-col sm:justify-start sm:space-x-0">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <Label htmlFor={notifyId} className="flex items-center gap-2">
                                <Bell className="h-4 w-4" aria-hidden /> Notify users
                            </Label>
                            <p id={notifyHintId} className="mt-1 text-xs text-muted-foreground">
                                Send push and in-app announcements when this item is created.
                            </p>
                        </div>
                        <Switch
                            id={notifyId}
                            aria-describedby={notifyHintId}
                            checked={checked}
                            onCheckedChange={onCheckedChange}
                        />
                    </div>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCancel}
                            className="w-full sm:w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={onContinue}
                            disabled={continueButtonDisabled}
                            className="w-full sm:w-auto"
                        >
                            {continueButtonText ?? "Continue"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default AddDialog