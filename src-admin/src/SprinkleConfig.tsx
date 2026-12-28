import React from 'react';

import {
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    IconButton,
    InputAdornment,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';

import { Add, ArrowDownward, ArrowUpward, ContentCopy, Delete, Edit, ListAlt, Opacity } from '@mui/icons-material';

import { DialogConfirm, DialogSelectID, I18n, Utils } from '@iobroker/gui-components';
import { ConfigGeneric, type ConfigGenericProps, type ConfigGenericState } from '@iobroker/json-config';

import SprinkleEditDialog from './Components/SprinkleEditDialog';
import { getNewSprinkler, METHOD_CONTROL_SM_OPTIONS, toStr, type SprinkleEntry } from './Components/sprinkleDefaults';

interface SprinkleConfigState extends ConfigGenericState {
    /** Index of the sprinkler, which is edited in the dialog */
    editIndex: number | null;
    /** Index of the sprinkler, for which the object ID is selected */
    selectIdIndex: number | null;
    /** Index of the sprinkler, which should be deleted (confirmation dialog) */
    deleteIndex: number | null;
}

const cellSx = { py: 0.5, px: 1 };

const tableSx = {
    display: 'none',
    '@container (min-width: 720px)': { display: 'block' },
};
const cardsSx = {
    display: 'flex',
    flexDirection: 'column',
    gap: 1.5,
    '@container (min-width: 720px)': { display: 'none' },
};
const infoColumnSx = {
    display: 'none',
    '@container (min-width: 1000px)': { display: 'table-cell' },
};

export default class SprinkleConfig extends ConfigGeneric<ConfigGenericProps, SprinkleConfigState> {
    static guiApiGeneration = 2;

    static getGuiApiGeneration(): number {
        return 2;
    }

    constructor(props: ConfigGenericProps) {
        super(props);
        Object.assign(this.state, { editIndex: null, selectIdIndex: null, deleteIndex: null });
    }

    getSprinklers(): SprinkleEntry[] {
        const value = ConfigGeneric.getValue(this.props.data, this.props.attr) as SprinkleEntry[] | undefined;
        return Array.isArray(value) ? value : [];
    }

    setSprinklers(sprinklers: SprinkleEntry[], cb?: () => void): void {
        void this.onChange(this.props.attr, sprinklers, cb);
    }

    updateSprinkler(index: number, changes: Partial<SprinkleEntry>): void {
        const sprinklers = [...this.getSprinklers()];
        sprinklers[index] = { ...sprinklers[index], ...changes };
        this.setSprinklers(sprinklers);
    }

    async getNameOfObject(id: string, index: number): Promise<string> {
        try {
            const obj = await this.props.oContext.socket.getObject(id);
            if (obj) {
                const name = Utils.getObjectNameFromObj(obj, I18n.getLanguage(), {}, false, true);
                if (name && name !== id) {
                    return name;
                }
            }
        } catch (e) {
            console.warn(`Cannot read object ${id}: ${e instanceof Error ? e.message : toStr(e)}`);
        }
        return `${I18n.t('Sprinkler')}${index + 1}`;
    }

    async onObjectSelected(index: number, id: string): Promise<void> {
        const sprinkleName = await this.getNameOfObject(id, index);
        this.updateSprinkler(index, { name: id, sprinkleName });
    }

    onAdd(): void {
        const sprinklers = [...this.getSprinklers()];
        sprinklers.push(getNewSprinkler(`${I18n.t('Sprinkler')}${sprinklers.length + 1}`));
        this.setSprinklers(sprinklers, () => this.setState({ selectIdIndex: sprinklers.length - 1 }));
    }

    onCopy(index: number): void {
        const sprinklers = [...this.getSprinklers()];
        const copy: SprinkleEntry = JSON.parse(JSON.stringify(sprinklers[index]));
        copy.sprinkleName = `${copy.sprinkleName} (${I18n.t('copy')})`;
        sprinklers.splice(index + 1, 0, copy);
        this.setSprinklers(sprinklers);
    }

    onMove(index: number, direction: -1 | 1): void {
        const sprinklers = [...this.getSprinklers()];
        const target = index + direction;
        if (target < 0 || target >= sprinklers.length) {
            return;
        }
        [sprinklers[index], sprinklers[target]] = [sprinklers[target], sprinklers[index]];
        this.setSprinklers(sprinklers);
    }

    onDelete(index: number): void {
        const sprinklers = [...this.getSprinklers()];
        sprinklers.splice(index, 1);
        this.setSprinklers(sprinklers);
    }

    renderEditDialog(): React.ReactNode {
        const index = this.state.editIndex;
        const sprinklers = this.getSprinklers();
        if (index === null || !sprinklers[index]) {
            return null;
        }
        const data = (this.props.data || {}) as Record<string, unknown>;
        const hasAddStartTime = Boolean(data.selectAddStartTime && data.selectAddStartTime !== 'noAddStartTime');
        const hasWeatherForecast = Boolean(
            data.weatherForecastService && data.weatherForecastService !== 'noWeatherData',
        );

        return (
            <SprinkleEditDialog
                sprinkler={sprinklers[index]}
                hasAddStartTime={hasAddStartTime}
                hasWeatherForecast={hasWeatherForecast}
                socket={this.props.oContext.socket}
                theme={this.props.oContext.theme}
                themeType={this.props.oContext.themeType}
                imagePrefix={this.props.oContext.imagePrefix}
                adapterName={this.props.oContext.adapterName}
                onClose={sprinkler => {
                    if (sprinkler) {
                        this.updateSprinkler(index, sprinkler);
                    }
                    this.setState({ editIndex: null });
                }}
            />
        );
    }

    renderSelectIdDialog(): React.ReactNode {
        const index = this.state.selectIdIndex;
        if (index === null) {
            return null;
        }
        const sprinkler = this.getSprinklers()[index];
        return (
            <DialogSelectID
                imagePrefix={this.props.oContext.imagePrefix ?? '../..'}
                dialogName={`admin.${this.props.oContext.adapterName}`}
                themeType={this.props.oContext.themeType}
                theme={this.props.oContext.theme}
                socket={this.props.oContext.socket}
                types={['state']}
                selected={sprinkler?.name || ''}
                onClose={() => this.setState({ selectIdIndex: null })}
                onOk={selected => {
                    const id = Array.isArray(selected) ? selected[0] : selected;
                    this.setState({ selectIdIndex: null });
                    if (id) {
                        void this.onObjectSelected(index, id);
                    }
                }}
            />
        );
    }

    renderDeleteDialog(): React.ReactNode {
        const index = this.state.deleteIndex;
        const sprinkler = index === null ? null : this.getSprinklers()[index];
        if (index === null || !sprinkler) {
            return null;
        }
        return (
            <DialogConfirm
                title={I18n.t('Delete sprinkler')}
                text={I18n.t('Do you really want to delete the sprinkler "%s"?', sprinkler.sprinkleName)}
                ok={I18n.t('Delete')}
                cancel={I18n.t('Cancel')}
                onClose={ok => {
                    this.setState({ deleteIndex: null });
                    if (ok) {
                        this.onDelete(index);
                    }
                }}
            />
        );
    }

    static getOptionLabel(options: { value: string; label: string }[], value: unknown): string {
        const option = options.find(opt => opt.value === value);
        return option ? I18n.t(option.label) : toStr(value);
    }

    renderNameField(
        sprinkler: SprinkleEntry,
        index: number,
        duplicate: boolean,
        withLabel?: boolean,
    ): React.JSX.Element {
        return (
            <TextField
                variant="standard"
                fullWidth
                label={withLabel ? I18n.t('Name') : undefined}
                value={sprinkler.sprinkleName || ''}
                error={duplicate || !sprinkler.sprinkleName}
                helperText={duplicate ? I18n.t('The name is used more than once') : undefined}
                onChange={e => this.updateSprinkler(index, { sprinkleName: e.target.value })}
            />
        );
    }

    renderIdField(sprinkler: SprinkleEntry, index: number, withLabel?: boolean): React.JSX.Element {
        return (
            <TextField
                variant="standard"
                fullWidth
                label={withLabel ? I18n.t('Object-ID sprinkler') : undefined}
                value={sprinkler.name || ''}
                error={!sprinkler.name}
                onChange={e => this.updateSprinkler(index, { name: e.target.value.trim() })}
                slotProps={{
                    input: {
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton
                                    size="small"
                                    title={I18n.t('Select object ID')}
                                    onClick={() => this.setState({ selectIdIndex: index })}
                                >
                                    <ListAlt fontSize="small" />
                                </IconButton>
                            </InputAdornment>
                        ),
                    },
                }}
            />
        );
    }

    renderEnabled(sprinkler: SprinkleEntry, index: number): React.JSX.Element {
        return (
            <Checkbox
                checked={sprinkler.enabled === true || (sprinkler.enabled as unknown) === 'true'}
                onChange={e => this.updateSprinkler(index, { enabled: e.target.checked })}
                slotProps={{ input: { 'aria-label': I18n.t('active') } }}
            />
        );
    }

    renderActions(index: number, count: number): React.JSX.Element {
        return (
            <>
                <Tooltip title={I18n.t('Edit sprinkler settings')}>
                    <IconButton
                        size="small"
                        color="primary"
                        className="sprinkler-edit"
                        aria-label={I18n.t('Edit sprinkler settings')}
                        onClick={() => this.setState({ editIndex: index })}
                    >
                        <Edit />
                    </IconButton>
                </Tooltip>
                <Tooltip title={I18n.t('Copy sprinkler')}>
                    <IconButton
                        size="small"
                        aria-label={I18n.t('Copy sprinkler')}
                        onClick={() => this.onCopy(index)}
                    >
                        <ContentCopy />
                    </IconButton>
                </Tooltip>
                <Tooltip title={I18n.t('Move up')}>
                    <span>
                        <IconButton
                            size="small"
                            aria-label={I18n.t('Move up')}
                            disabled={index === 0}
                            onClick={() => this.onMove(index, -1)}
                        >
                            <ArrowUpward />
                        </IconButton>
                    </span>
                </Tooltip>
                <Tooltip title={I18n.t('Move down')}>
                    <span>
                        <IconButton
                            size="small"
                            aria-label={I18n.t('Move down')}
                            disabled={index === count - 1}
                            onClick={() => this.onMove(index, 1)}
                        >
                            <ArrowDownward />
                        </IconButton>
                    </span>
                </Tooltip>
                <Tooltip title={I18n.t('Delete')}>
                    <IconButton
                        size="small"
                        color="error"
                        aria-label={I18n.t('Delete')}
                        onClick={() => this.setState({ deleteIndex: index })}
                    >
                        <Delete />
                    </IconButton>
                </Tooltip>
            </>
        );
    }

    renderRow(
        sprinkler: SprinkleEntry,
        index: number,
        count: number,
        names: Record<string, number>,
    ): React.JSX.Element {
        const duplicate = (names[sprinkler.sprinkleName] || 0) > 1;
        return (
            <TableRow
                key={index}
                hover
                className="sprinkler-row"
                sx={theme => ({
                    opacity: sprinkler.enabled ? 1 : 0.6,
                    '&:nth-of-type(odd)': {
                        backgroundColor: theme.palette.action.hover,
                    },
                    // Stellt sicher, dass der Hover-Effekt auch bei eingefärbten Zeilen sichtbar bleibt
                    '&:hover': {
                        backgroundColor: `${theme.palette.action.selected} !important`,
                    },
                })}
            >
                <TableCell sx={{ ...cellSx, textAlign: 'center', width: 40 }}>{index + 1}</TableCell>
                <TableCell sx={{ ...cellSx, width: 60, textAlign: 'center' }}>
                    {this.renderEnabled(sprinkler, index)}
                </TableCell>
                <TableCell sx={{ ...cellSx, minWidth: 160 }}>
                    {this.renderNameField(sprinkler, index, duplicate)}
                </TableCell>
                <TableCell sx={{ ...cellSx, minWidth: 220 }}>{this.renderIdField(sprinkler, index)}</TableCell>
                <TableCell sx={{ ...cellSx, ...infoColumnSx, minWidth: 160 }}>
                    <Typography variant="body2">
                        {SprinkleConfig.getOptionLabel(METHOD_CONTROL_SM_OPTIONS, sprinkler.methodControlSM)}
                    </Typography>
                </TableCell>
                <TableCell sx={{ ...cellSx, ...infoColumnSx, minWidth: 100 }}>
                    <Typography variant="body2">{sprinkler.wateringTime} min</Typography>
                </TableCell>
                <TableCell sx={{ ...cellSx, whiteSpace: 'nowrap', width: 200 }}>
                    {this.renderActions(index, count)}
                </TableCell>
            </TableRow>
        );
    }

    renderCard(
        sprinkler: SprinkleEntry,
        index: number,
        count: number,
        names: Record<string, number>,
    ): React.JSX.Element {
        const duplicate = (names[sprinkler.sprinkleName] || 0) > 1;
        return (
            <Paper
                key={index}
                variant="outlined"
                className="sprinkler-card"
                sx={{ p: 1.5, opacity: sprinkler.enabled ? 1 : 0.6 }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography
                        variant="subtitle2"
                        sx={{ minWidth: 28, fontWeight: 'bold' }}
                    >
                        {index + 1}.
                    </Typography>
                    <FormControlLabel
                        control={this.renderEnabled(sprinkler, index)}
                        label={I18n.t('active')}
                        sx={{ mr: 0 }}
                    />
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 0.5 }}>
                    {this.renderNameField(sprinkler, index, duplicate, true)}
                    {this.renderIdField(sprinkler, index, true)}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, rowGap: 0.5, opacity: 0.8 }}>
                        <Typography
                            variant="body2"
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                        >
                            <Opacity fontSize="small" />
                            {SprinkleConfig.getOptionLabel(METHOD_CONTROL_SM_OPTIONS, sprinkler.methodControlSM)} (
                            {sprinkler.wateringTime} min)
                        </Typography>
                    </Box>
                </Box>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        flexWrap: 'wrap',
                        mt: 1,
                        pt: 0.5,
                        borderTop: theme => `1px solid ${theme.palette.divider}`,
                    }}
                >
                    {this.renderActions(index, count)}
                </Box>
            </Paper>
        );
    }

    renderItem(): React.JSX.Element {
        const sprinklers = this.getSprinklers();
        const names: Record<string, number> = {};
        sprinklers.forEach(s => (names[s.sprinkleName] = (names[s.sprinkleName] || 0) + 1));

        return (
            <Box sx={{ width: '100%', minWidth: 0, maxWidth: '100%', containerType: 'inline-size' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, flexWrap: 'wrap' }}>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<Add />}
                        className="sprinkler-add"
                        onClick={() => this.onAdd()}
                    >
                        {I18n.t('Add sprinkler')}
                    </Button>
                    <Typography
                        variant="body2"
                        sx={{ opacity: 0.7 }}
                    >
                        {I18n.t(
                            '%s sprinklers configured, %s active',
                            sprinklers.length,
                            sprinklers.filter(s => s.enabled).length,
                        )}
                    </Typography>
                </Box>
                <TableContainer
                    component={Paper}
                    variant="outlined"
                    sx={{ ...tableSx, overflowX: 'auto', maxWidth: '100%' }}
                >
                    <Table
                        size="small"
                        stickyHeader
                    >
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ ...cellSx, textAlign: 'center' }}>{I18n.t('Nr')}</TableCell>
                                <TableCell sx={{ ...cellSx, textAlign: 'center' }}>{I18n.t('active')}</TableCell>
                                <TableCell sx={cellSx}>{I18n.t('Name')}</TableCell>
                                <TableCell sx={cellSx}>{I18n.t('Object-ID sprinkler')}</TableCell>
                                <TableCell sx={{ ...cellSx, ...infoColumnSx }}>
                                    {I18n.t('Method of controlling soil moisture')}
                                </TableCell>
                                <TableCell sx={{ ...cellSx, ...infoColumnSx }}>
                                    {I18n.t('Watering time in min')}
                                </TableCell>
                                <TableCell sx={cellSx} />
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {sprinklers.length ? (
                                sprinklers.map((sprinkler, i) => this.renderRow(sprinkler, i, sprinklers.length, names))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        sx={{ textAlign: 'center', py: 4, opacity: 0.7 }}
                                    >
                                        {I18n.t('No sprinklers configured yet. Click on "Add sprinkler".')}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Box
                    className="sprinkler-cards"
                    sx={cardsSx}
                >
                    {sprinklers.length ? (
                        sprinklers.map((sprinkler, i) => this.renderCard(sprinkler, i, sprinklers.length, names))
                    ) : (
                        <Paper
                            variant="outlined"
                            sx={{ textAlign: 'center', p: 3, opacity: 0.7 }}
                        >
                            {I18n.t('No sprinklers configured yet. Click on "Add sprinkler".')}
                        </Paper>
                    )}
                </Box>
                {this.renderEditDialog()}
                {this.renderSelectIdDialog()}
                {this.renderDeleteDialog()}
            </Box>
        );
    }
}
